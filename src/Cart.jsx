import { useEffect, useState } from 'react';
import { ActionIcon, Box, Button, Divider, Drawer, Group, Progress, ScrollArea, SegmentedControl, Stack, Text, TextInput, Textarea, ThemeIcon, Title } from '@mantine/core';
import { IconCircleCheck, IconMinus, IconPlus, IconShoppingCart, IconTrash, IconTruckDelivery } from '@tabler/icons-react';
import { FREE_SHIPPING, PRODUCTS, SHIPPING_COST } from './data';
import { useShop } from './store';

export default function CartDrawer({ t, lang, icons }) {
  const { items, dispatch, subtotal, cartOpen, setCartOpen, setPreview } = useShop();
  const [step, setStep] = useState('cart');
  const [f, setF] = useState({ name: '', email: '', address: '', pay: 'blik' });
  const [tried, setTried] = useState(false);
  const L = lang === 'pl' ? 2 : 3;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING_COST;
  const total = subtotal + shipping;
  useEffect(() => {
    if (cartOpen) return undefined;
    const id = setTimeout(() => { setStep('cart'); setTried(false); }, 300);
    return () => clearTimeout(id);
  }, [cartOpen]);
  const err = (v) => (tried && !v.trim() ? t.req : null);
  const submit = () => {
    setTried(true);
    if (!f.name.trim() || !f.email.includes('@') || !f.address.trim()) return;
    dispatch({ type: 'clear' });
    setStep('done');
  };
  const title = step === 'form' ? t.formT : t.cart;
  return (
    <Drawer opened={cartOpen} onClose={() => setCartOpen(false)} position="right" size="md" padding="lg"
      title={<Title order={3} fz={24}>{title}</Title>}>
      {step === 'done' && (
        <Stack align="center" ta="center" py={60} gap="md">
          <ThemeIcon size={84} radius="xl" variant="light" color="green"><IconCircleCheck size={48} /></ThemeIcon>
          <Title order={3}>{t.doneT}</Title>
          <Text c="dimmed" maw={300}>{t.doneD}</Text>
          <Button radius="xl" onClick={() => setCartOpen(false)}>{t.cont}</Button>
        </Stack>
      )}
      {step !== 'done' && items.length === 0 && (
        <Stack align="center" ta="center" py={60} gap="sm">
          <ThemeIcon size={84} radius="xl" variant="light"><IconShoppingCart size={44} /></ThemeIcon>
          <Title order={4}>{t.cartEmpty}</Title>
          <Text c="dimmed">{t.cartEmptyD}</Text>
          <Button radius="xl" mt="sm" onClick={() => setCartOpen(false)}>{t.cont}</Button>
        </Stack>
      )}
      {step !== 'done' && items.length > 0 && (
        <Stack h="calc(100dvh - 100px)" gap="md">
          {step === 'cart' ? (
            <>
              <Box>
                <Group gap={6} mb={6}><IconTruckDelivery size={18} /><Text size="sm" fw={600}>
                  {subtotal >= FREE_SHIPPING ? t.freeOk : t.freeLeft.replace('{n}', FREE_SHIPPING - subtotal)}</Text></Group>
                <Progress value={Math.min(100, (subtotal / FREE_SHIPPING) * 100)} radius="xl" size="md" animated={subtotal < FREE_SHIPPING} />
              </Box>
              <ScrollArea style={{ flex: 1 }} type="auto" offsetScrollbars>
                <Stack gap="sm">
                  {items.map((it) => {
                    const p = PRODUCTS[it.id];
                    const Icon = icons[p[1]];
                    return (
                      <Group key={it.key} wrap="nowrap" gap="sm" className="line">
                        <ThemeIcon size={52} radius="lg" variant="light" onClick={() => { setCartOpen(false); setPreview(it.id); }} style={{ cursor: 'pointer' }}><Icon size={28} /></ThemeIcon>
                        <Box flex={1} miw={0}>
                          <Text fw={700} size="sm" lh={1.2}>{p[L]}{it.variant && ` · ${it.variant}`}</Text>
                          <Text size="xs" c="dimmed">{p[4]} zł</Text>
                          <Group gap={4} mt={4} wrap="nowrap">
                            <ActionIcon size="sm" variant="default" radius="xl" aria-label="-" onClick={() => dispatch({ type: 'qty', key: it.key, qty: it.qty - 1 })}><IconMinus size={12} /></ActionIcon>
                            <Text size="sm" fw={700} w={22} ta="center">{it.qty}</Text>
                            <ActionIcon size="sm" variant="default" radius="xl" aria-label="+" onClick={() => dispatch({ type: 'qty', key: it.key, qty: it.qty + 1 })}><IconPlus size={12} /></ActionIcon>
                          </Group>
                        </Box>
                        <Stack gap={4} align="flex-end">
                          <Text fw={700}>{p[4] * it.qty} zł</Text>
                          <ActionIcon variant="subtle" color="red" radius="xl" aria-label={t.remove} onClick={() => dispatch({ type: 'remove', key: it.key })}><IconTrash size={18} /></ActionIcon>
                        </Stack>
                      </Group>
                    );
                  })}
                </Stack>
              </ScrollArea>
            </>
          ) : (
            <ScrollArea style={{ flex: 1 }} type="auto" offsetScrollbars>
              <Stack gap="sm">
                <TextInput label={t.name} value={f.name} error={err(f.name)} onChange={(e) => setF({ ...f, name: e.target.value })} />
                <TextInput label={t.email} type="email" value={f.email} error={tried && !f.email.includes('@') ? t.req : null} onChange={(e) => setF({ ...f, email: e.target.value })} />
                <Textarea label={t.address} autosize minRows={2} value={f.address} error={err(f.address)} onChange={(e) => setF({ ...f, address: e.target.value })} />
                <div>
                  <Text size="sm" fw={500} mb={4}>{t.pay}</Text>
                  <SegmentedControl fullWidth radius="xl" value={f.pay} onChange={(v) => setF({ ...f, pay: v })}
                    data={[{ value: 'blik', label: t.blik }, { value: 'transfer', label: t.transfer }, { value: 'cod', label: t.cod }]} />
                </div>
              </Stack>
            </ScrollArea>
          )}
          <Divider />
          <Stack gap={4}>
            <Group justify="space-between"><Text size="sm" c="dimmed">{t.sub}</Text><Text size="sm">{subtotal} zł</Text></Group>
            <Group justify="space-between"><Text size="sm" c="dimmed">{t.ship}</Text><Text size="sm">{shipping ? `${shipping} zł` : t.free}</Text></Group>
            <Group justify="space-between"><Text ff="heading" fw={700} fz={20}>{t.total}</Text><Text ff="heading" fw={800} fz={22}>{total} zł</Text></Group>
          </Stack>
          {step === 'cart' ? (
            <Group wrap="nowrap">
              <Button variant="subtle" color="gray" radius="xl" onClick={() => dispatch({ type: 'clear' })}>{t.clear}</Button>
              <Button flex={1} radius="xl" size="md" onClick={() => setStep('form')}>{t.checkout}</Button>
            </Group>
          ) : (
            <Group wrap="nowrap">
              <Button variant="subtle" color="gray" radius="xl" onClick={() => setStep('cart')}>{t.back}</Button>
              <Button flex={1} radius="xl" size="md" onClick={submit}>{t.order}</Button>
            </Group>
          )}
        </Stack>
      )}
    </Drawer>
  );
}
