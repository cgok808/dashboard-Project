const GlassCard = ({ children, className = "" }) => {
  return (
    <section
      className={`glass rounded-2xl p-6 inline-block ${className}`}
    >
      {children}
    </section>
  );
};

export { GlassCard };
