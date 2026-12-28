const GlassCard = ({ children, className = "" }) => {
  return <section className={`glass ${className}`}>{children}</section>;
};

export { GlassCard };
