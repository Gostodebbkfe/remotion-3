// Declarações para imports de assets empacotados pelo bundler (CSS de fontes locais).
declare module "*.css" {
  const content: Record<string, string>;
  export default content;
}
