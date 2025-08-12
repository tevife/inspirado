"use client";
import { useForm } from "react-hook-form";
import { useState } from "react";

type FormData = { authorId: string; imageUrl: string; title: string; tags: string };

export default function UploadPage() {
  const { register, handleSubmit, reset } = useForm<FormData>({ defaultValues: { authorId: "u1" } });
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/pins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, tags: data.tags ? data.tags.split(",").map(s=>s.trim()).filter(Boolean) : [] }),
      });
      const text = await res.text();
      if (!res.ok) {
        let err: any;
        try { err = JSON.parse(text); } catch { err = { error: text }; }
        setMsg(err?.error || "Falha ao enviar");
        return;
      }
      const pin = JSON.parse(text);
      localStorage.setItem("inspire-refresh", "1");
      window.location.href = `/pin/${pin.id}`;
    } catch (e: any) {
      setMsg(e?.message || "Erro inesperado");
    } finally {
      setLoading(false);
      reset({ authorId: data.authorId, title: "", imageUrl: "", tags: "" });
    }
  };

  return (
    <div className="max-w-lg mx-auto card p-4">
      <h1 className="text-lg font-semibold mb-4">Enviar Pin</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
        <select className="input" {...register("authorId", { required: true })}>
          <option value="u1">Ana</option><option value="u2">Bruno</option><option value="u3">Clara</option><option value="u4">Diego</option><option value="u5">Eva</option>
        </select>
        <input className="input" placeholder="URL da imagem (http/https)" {...register("imageUrl", { required: true })} />
        <input className="input" placeholder="Título" {...register("title", { required: true })} />
        <input className="input" placeholder="tags (separadas por vírgula)" {...register("tags")} />
        <button className="btn" type="submit" disabled={loading}>{loading ? "Enviando..." : "Publicar"}</button>
        {msg && <div className="text-sm text-red-600">{msg}</div>}
      </form>
    </div>
  );
}
