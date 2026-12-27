/** A mensagem que a loja recebe, no mesmo formato que o sistema envia. */
const OrderMessage = ({ className }: { className?: string }) => (
  <figure className={className}>
    <div className="rounded-2xl rounded-bl-none bg-[#d9fdd3] p-4 text-[0.8125rem] leading-snug text-[#111b21] shadow-xl">
      <p className="font-bold">Novo pedido pela loja</p>
      <p className="mt-2 font-bold">Produtos:</p>
      <p>- Blusa de Seda Branca (qtd: 1) - R$ 189,90</p>
      <p>- Calça Jeans Skinny (qtd: 1) - R$ 249,90</p>
      <p className="mt-2 font-bold">Total: R$ 439,80</p>
      <p className="mt-2 font-bold">Meus dados:</p>
      <p>Nome: Marina Alves</p>
      <p>Telefone: (85) 5555-0100</p>
      <p className="mt-1 text-right text-[0.6875rem] text-[#54656f]">14:32</p>
    </div>
    <figcaption className="sr-only">Exemplo do pedido que chega no WhatsApp da loja</figcaption>
  </figure>
);

export default OrderMessage;
