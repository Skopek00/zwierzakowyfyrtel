import { useEffect, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Group, Modal, SegmentedControl, SimpleGrid, Stack, Text, ThemeIcon, Title, UnstyledButton } from '@mantine/core';
import { IconHeart, IconHeartFilled, IconMinus, IconPlus, IconShoppingCartPlus, IconTruckDelivery } from '@tabler/icons-react';
import { PRODUCTS, VARIANTS } from './data';
import { useAdd, useShop } from './store';

const TONES = ['forest', 'yellow', 'cyan'];

export default function ProductModal({ t, lang, icons }) {
  const { preview, setPreview, favs, toggleFav } = useShop();
  const add = useAdd(t, lang);
  const [variant, setVariant] = useState('');
  const [qty, setQty] = useState(1);
  const p = preview === null ? null : PRODUCTS[preview];
  useEffect(() => {
    setQty(1);
    setVariant(p ? VARIANTS[p[1]]?.[1] ?? '' : '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);
  const L = lang === 'pl' ? 2 : 3;
  const related = p
    ? PRODUCTS.map((x, id) => ({ x, id })).filter(({ x, id }) => id !== preview && x[0] === p[0])
        .sort((a, b) => (b.x[1] === p[1]) - (a.x[1] === p[1])).slice(0, 3)
    : [];
  const Icon = p ? icons[p[1]] : null;
  const fav = favs.includes(preview);
  return (
    <Modal opened={preview !== null} onClose={() => setPreview(null)} size="lg" radius="xl" centered
      title={<Text ff="heading" fw={700} fz={18}>{t.details}</Text>}>
      {p && (
        <Stack gap="lg">
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
            <Box className="ph mph" data-tone={preview % 3}>
              <ThemeIcon size={120} radius="xl" variant="light" color={TONES[preview % 3]}><Icon size={64} stroke={1.5} /></ThemeIcon>
            </Box>
            <Stack gap="sm">
              <Group justify="space-between" wrap="nowrap" align="flex-start">
                <Title order={3} fz={26}>{p[L]}</Title>
                <ActionIcon variant="light" color={fav ? 'red' : 'gray'} radius="xl" size="lg" aria-label={t.fav} onClick={() => toggleFav(preview)}>
                  {fav ? <IconHeartFilled size={20} /> : <IconHeart size={20} />}
                </ActionIcon>
              </Group>
              <Group gap="sm"><Text ff="heading" fw={800} fz={30}>{p[4]} zł</Text><Badge color="green" variant="light">{t.inStock}</Badge></Group>
              <Text c="dimmed" size="sm">{t.d[p[1]]}</Text>
              {VARIANTS[p[1]] && (
                <div>
                  <Text size="sm" fw={600} mb={4}>{t.size}</Text>
                  <SegmentedControl radius="xl" value={variant} onChange={setVariant} data={VARIANTS[p[1]]} />
                </div>
              )}
              <Group gap="sm" mt="xs" wrap="nowrap">
                <Group gap={6} wrap="nowrap" aria-label={t.qty}>
                  <ActionIcon variant="default" radius="xl" aria-label="-" onClick={() => setQty((q) => Math.max(1, q - 1))}><IconMinus size={16} /></ActionIcon>
                  <Text fw={700} w={24} ta="center">{qty}</Text>
                  <ActionIcon variant="default" radius="xl" aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))}><IconPlus size={16} /></ActionIcon>
                </Group>
                <Button flex={1} radius="xl" leftSection={<IconShoppingCartPlus size={18} />} onClick={() => add(preview, variant, qty)}>
                  {t.add} · {p[4] * qty} zł
                </Button>
              </Group>
              <Group gap={6} c="dimmed"><IconTruckDelivery size={18} /><Text size="sm">{t.shipNote}</Text></Group>
            </Stack>
          </SimpleGrid>
          <div>
            <Text ff="heading" fw={700} mb="xs">{t.related}</Text>
            <SimpleGrid cols={3} spacing="xs">
              {related.map(({ x, id }) => {
                const RI = icons[x[1]];
                return (
                  <UnstyledButton key={id} onClick={() => setPreview(id)} className="related">
                    <ThemeIcon variant="light" radius="md" size={34}><RI size={20} /></ThemeIcon>
                    <Text size="xs" fw={600} lh={1.2} mt={6}>{x[L]}</Text>
                    <Text size="xs" c="dimmed">{x[4]} zł</Text>
                  </UnstyledButton>
                );
              })}
            </SimpleGrid>
          </div>
        </Stack>
      )}
    </Modal>
  );
}
