import ItemClient from './ItemClient';

export default async function ItemPage(
  { params }: { params: Promise<{ id: string }> } // 👈 params — Promise
) {
  const { id } = await params; // 👈 обязательно await
  return <ItemClient id={id} />;
}
