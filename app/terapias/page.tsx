"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Profissional = { id: number; name: string; slug: string | null; profile_id: string | null; photo_url: string | null; profile_photo_url: string | null; online_service: boolean | null };
type Terapia = { id: number; name: string; active: boolean | null; is_active: boolean | null };
type Vinculo = { therapist_id: number; specialty_id: number };
type Servico = { therapist_id: string; category: string | null };
const normalizar = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
const ajuda = "https://wa.me/5551980339532?text=" + encodeURIComponent("Olá! Preciso de ajuda para escolher uma terapia online na AuraMeets.");

export default function TerapiasPage() {
  const [profissionais, setProfissionais] = useState<Profissional[]>([]);
  const [terapias, setTerapias] = useState<Terapia[]>([]);
  const [vinculos, setVinculos] = useState<Vinculo[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    async function carregar() {
      setCarregando(true); setErro("");
      try {
        const resultados = await Promise.all([
          supabase.from("therapists").select("id,name,slug,profile_id,photo_url,profile_photo_url,online_service").eq("active", true).in("approval_status", ["approved", "aprovado"]).order("name").limit(1000),
          supabase.from("specialties").select("id,name,active,is_active").order("name").limit(1000),
          supabase.from("therapist_specialties").select("therapist_id,specialty_id").in("approval_status", ["approved", "aprovado"]).limit(10000),
          supabase.from("services").select("therapist_id,category").eq("status", "active").in("approval_status", ["approved", "aprovado"]).eq("online", true).limit(10000),
        ]);
        if (resultados.some(resultado => resultado.error)) throw new Error("consulta");
        if (!ativo) return;
        setProfissionais((resultados[0].data || []) as Profissional[]);
        setTerapias(((resultados[1].data || []) as Terapia[]).filter(t => t.active !== false && t.is_active !== false));
        setVinculos((resultados[2].data || []) as Vinculo[]);
        setServicos((resultados[3].data || []) as Servico[]);
      } catch { if (ativo) setErro("Não foi possível carregar as terapias. Tente novamente."); }
      finally { if (ativo) setCarregando(false); }
    }
    void carregar(); return () => { ativo = false; };
  }, [tentativa]);

  function profissionaisDaTerapia(terapia: Terapia) {
    return profissionais.filter(p => vinculos.some(v => v.therapist_id === p.id && v.specialty_id === terapia.id) && (
      p.online_service === true || servicos.some(s => s.therapist_id === p.profile_id && s.category && normalizar(s.category) === normalizar(terapia.name))
    ));
  }
  const disponiveis = terapias.filter(t => profissionaisDaTerapia(t).length > 0);
  const filtradas = disponiveis.filter(t => normalizar(t.name).includes(normalizar(busca)));
  const terapia = disponiveis.find(t => t.id === selecionada);
  const lista = terapia ? profissionaisDaTerapia(terapia) : [];

  return <main className="terapias">
    <header><img src="/logo-aurameets-home3.png" alt="AuraMeets" /><Link href="/">Voltar ao início</Link></header>
    <div className="banner-maos"><img src="/hero-aura-maos-limpa.png" alt="Duas mãos se aproximando em um gesto de acolhimento" /></div>
    <section>
      <h1>{terapia ? terapia.name : "Terapias online"}</h1>
      {carregando ? <p role="status">Carregando terapias...</p> : erro ? <div role="alert"><p>{erro}</p><button className="acao" onClick={() => setTentativa(v => v + 1)}>Tentar novamente</button></div> : terapia ? <>
        <button className="voltar" onClick={() => setSelecionada(null)}>Escolher outra terapia</button>
        <div className="profissionais">{lista.map(p => <article key={p.id}>
          <div className="foto">{p.profile_photo_url || p.photo_url ? <img src={p.profile_photo_url || p.photo_url || ""} alt={`Foto de ${p.name}`} /> : <span aria-hidden="true">{p.name.charAt(0)}</span>}</div>
          <h2>{p.name}</h2><p>Atendimento online</p>
          <Link className="acao" href={p.slug ? `/terapeuta/${encodeURIComponent(p.slug)}` : `/terapeutas?therapistId=${p.id}`}>Conhecer profissional</Link>
        </article>)}</div>
      </> : <>
        <p className="orientacao">Escolha uma terapia para ver os profissionais.</p>
        <label className="busca">Buscar terapia<input type="search" value={busca} onChange={e => setBusca(e.target.value)} placeholder="Digite o nome da terapia" /></label>
        <div className="lista">{filtradas.map(t => <button key={t.id} onClick={() => { setSelecionada(t.id); setBusca(""); }}>{t.name}<span>{profissionaisDaTerapia(t).length} {profissionaisDaTerapia(t).length === 1 ? "profissional" : "profissionais"}</span></button>)}</div>
        {filtradas.length === 0 && <p role="status">{busca ? "Nenhuma terapia encontrada com esse nome." : "Nenhuma terapia com atendimento online confirmado disponível neste momento."}</p>}
      </>}
      <a className="ajuda" href={ajuda} target="_blank" rel="noopener noreferrer">Ajude a escolher pelo WhatsApp</a>
    </section>
    <style jsx>{`
      .terapias{min-height:100svh;background:#fcfaff;color:#291738;padding:0 24px 48px;font-family:Arial,Helvetica,sans-serif;box-sizing:border-box}
      header{max-width:1100px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:20px 0;border-bottom:1px solid #e5d9ee}header img{width:200px;max-width:48%;height:auto}header :global(a){color:#572383;font-size:16px;text-underline-offset:4px}
      .banner-maos{max-width:1100px;height:300px;margin:24px auto 0;border-radius:20px;overflow:hidden;background:#e9d9ed}.banner-maos img{width:100%;height:100%;object-fit:cover;object-position:center 53%}
      section{max-width:1000px;margin:40px auto 0}h1{font-family:Georgia,serif;font-size:clamp(32px,4vw,48px);font-weight:400;margin:0 0 18px;overflow-wrap:anywhere}.orientacao{font-size:18px;color:#665d71;line-height:1.6}
      .busca{display:grid;gap:10px;max-width:520px;font-size:16px;margin:24px 0}input{font:inherit;width:100%;box-sizing:border-box;border:1px solid #cdb5df;border-radius:12px;padding:16px;background:white;color:#291738}
      .lista{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.lista button{font:inherit;font-weight:700;font-size:18px;text-align:left;color:#572383;background:white;border:1px solid #d8c4e8;border-radius:16px;padding:22px;min-height:104px;cursor:pointer;overflow-wrap:anywhere}.lista button:hover{background:#efe4f7}.lista span{display:block;font-size:14px;font-weight:400;color:#665d71;margin-top:10px}
      .profissionais{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px;margin-top:24px}article{background:white;border:1px solid #e1d2ed;border-radius:18px;padding:20px;display:flex;flex-direction:column;text-align:center}h2{font-size:21px;line-height:1.3;margin:18px 0 8px;overflow-wrap:anywhere}article p{font-size:16px;color:#665d71;margin:0 0 20px}.foto{height:230px;border-radius:12px;background:#eee4f7;overflow:hidden;display:flex;align-items:center;justify-content:center}.foto img{width:100%;height:100%;object-fit:cover;object-position:center top}.foto span{font-size:56px;color:#572383}
      .terapias :global(.acao){display:flex;justify-content:center;align-items:center;border:0;border-radius:12px;background:#572383;color:white;padding:16px;font:inherit;font-size:16px;font-weight:700;text-decoration:none;text-align:center;cursor:pointer;min-height:56px;box-sizing:border-box;margin-top:auto}.voltar{border:0;background:transparent;color:#572383;font:inherit;font-size:16px;text-decoration:underline;cursor:pointer;padding:8px 0}.ajuda{display:inline-block;background:#147749;color:white;text-decoration:none;border-radius:12px;padding:16px 20px;font-size:16px;font-weight:700;margin-top:32px}.terapias :global(a:focus-visible),button:focus-visible,input:focus-visible{outline:3px solid #a268d0;outline-offset:4px}
      @media(max-width:800px){.lista,.profissionais{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.banner-maos{height:210px;margin-top:18px;border-radius:16px}.banner-maos img{object-position:center center}.terapias{padding:0 20px 32px}header img{width:155px}section{margin-top:28px}.lista,.profissionais{grid-template-columns:1fr}.lista button{min-height:84px}.foto{height:280px}.ajuda{display:block;text-align:center;line-height:1.5}}
    `}</style>
  </main>;
}
