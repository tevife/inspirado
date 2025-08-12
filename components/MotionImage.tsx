"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Image, { ImageProps } from "next/image";
type Props = ImageProps & { rounded?: boolean };
export default function MotionImage({ rounded, className, ...props }: Props) {
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.div initial={{ opacity: 0.0, scale: 0.985 }} animate={{ opacity: loaded ? 1 : 0.6, scale: loaded ? 1 : 0.985 }} transition={{ duration: 0.35, ease: "easeOut" }} className={rounded ? "overflow-hidden rounded-xl" : undefined}>
      {!loaded && <div className="w-full aspect-[4/3] bg-neutral-100 animate-pulse" />}
      <Image {...props} onLoadingComplete={() => setLoaded(true)} loading="lazy" decoding="async" className={className ?? ""} />
      {/* fallback para limpar skeleton em erro */}
      {/* @ts-ignore */}
      <Image {...props} onError={() => setLoaded(true)} style={{ display: "none" }} />
    </motion.div>
  );
}
