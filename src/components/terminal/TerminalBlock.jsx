/**
 * Pembungkus tiap section sebagai blok output terminal.
 * Contoh: $ cat about.txt
 */
export function TerminalBlock({ id, file, comment, children, accent = false }) {
    return (
        <section id={id} aria-label={id} className="relative mx-auto w-full max-w-4xl scroll-mt-28 px-4">
            <div className={`term-panel overflow-hidden rounded-xl ${accent ? 'shadow-glow' : ''}`}>
                {/* title bar per-block */}
                <div className="flex items-center gap-2 border-b border-matrix-line bg-black/40 px-4 py-2.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-matrix-red/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-matrix-amber/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-matrix-phosphor/80" />
                    <span className="ml-3 font-mono text-[11px] tracking-wider text-matrix-dim">
                        suparman@dev: ~/{file}
                    </span>
                    {comment && (
                        <span className="ml-auto hidden font-mono text-[11px] text-matrix-dim sm:inline">
                            # {comment}
                        </span>
                    )}
                </div>
                <div className="px-5 py-5 sm:px-7 sm:py-6">
                    <p className="mb-4 font-mono text-[13px] sm:text-sm">
                        <span className="text-matrix-amber">➜</span>{' '}
                        <span className="text-matrix-cyan">~</span>{' '}
                        <span className="text-matrix-phosphor text-glow">$ cat {file}</span>
                        <span className="caret-block ml-2 hidden" aria-hidden="true" />
                    </p>
                    <div className="font-mono text-[13.5px] leading-relaxed text-[#c9ffda] sm:text-[14.5px]">
                        {children}
                    </div>
                </div>
            </div>
        </section>
    );
}
