import { useEffect, useRef, useState } from 'react';
import {
  ActionIcon, Badge, Box, Button, Card, Chip, Container, Group, Indicator, Paper, SegmentedControl,
  Select, SimpleGrid, Stack, Text, TextInput, ThemeIcon, Title, useComputedColorScheme, useMantineColorScheme,
} from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import {
  IconPaw, IconMoon, IconSun, IconShoppingCart, IconShoppingCartPlus, IconTruckDelivery, IconRuler2,
  IconHome, IconMessageCircle, IconBone, IconDroplet, IconLink, IconCircleDashed, IconToolsKitchen2,
  IconFish, IconStack2, IconBed, IconBallTennis, IconCat, IconDog, IconHeart, IconHeartFilled, IconSearch, IconArrowRight, IconMail,
} from '@tabler/icons-react';
import { T, CATS, PRODUCTS, VARIANTS } from './data';
import { ShopProvider, useAdd, useShop } from './store';
import CartDrawer from './Cart';
import ProductModal from './ProductModal';

const CAT_ICON = {
  kd: IconBone, md: IconDroplet, sm: IconLink, ob: IconCircleDashed, mi: IconToolsKitchen2, ko: IconHome,
  kk: IconFish, dr: IconStack2, le: IconBed, za: IconBallTennis,
};
const TONES = ['accent', 'lime', 'teal'];

function Reveal({ children, delay = 0 }) {
  const ref = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <div ref={ref} className={`reveal${on ? ' in' : ''}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

function Header({ t, lang, setLang, cart }) {
  const { setCartOpen } = useShop();
  const { setColorScheme } = useMantineColorScheme();
  const scheme = useComputedColorScheme('dark', { getInitialValueInEffect: true });
  return (
    <Box component="header" className="site-header">
      <Container size={1160}>
        <Group h={64} gap="xs" wrap="nowrap">
          <Group component="a" href="#top" gap="sm" mr="auto" wrap="nowrap" className="logo">
            <ThemeIcon size={36} radius="md" variant="gradient" gradient={{ from: 'accent.4', to: 'lime.5', deg: 135 }}><IconPaw size={20} /></ThemeIcon>
            <Text ff="heading" fw={800} fz={18} visibleFrom="xs">Zwierzakowy Fyrtel</Text>
          </Group>
          <Group gap={2} visibleFrom="sm" mr="sm">
            {[['#sklep', t.nShop], ['#o-nas', t.nAbout], ['#kontakt', t.nContact]].map(([h, l]) => (
              <Button key={h} component="a" href={h} variant="subtle" color="gray" size="sm" c="dimmed" className="navlink">{l}</Button>
            ))}
          </Group>
          <Button variant="default" size="compact-md" onClick={() => setLang(lang === 'pl' ? 'en' : 'pl')} aria-label="Language">
            {lang === 'pl' ? 'EN' : 'PL'}
          </Button>
          <ActionIcon variant="default" size={34} aria-label="Theme" onClick={() => setColorScheme(scheme === 'dark' ? 'light' : 'dark')}>
            {scheme === 'dark' ? <IconSun size={18} /> : <IconMoon size={18} />}
          </ActionIcon>
          <Indicator key={cart} className="bump" label={cart} size={17} disabled={!cart} offset={3} color="accent.4" styles={{ indicator: { color: '#062312', fontWeight: 800 } }}>
            <ActionIcon onClick={() => setCartOpen(true)} variant="filled" size={34} aria-label={t.cart}>
              <IconShoppingCart size={18} />
            </ActionIcon>
          </Indicator>
        </Group>
      </Container>
    </Box>
  );
}

function Hero({ t, onPick }) {
  const pets = [['dog', IconDog, t.hDog, t.hDogS], ['cat', IconCat, t.hCat, t.hCatS]];
  return (
    <section className="hero">
      <Container size={1160} className="hero-in">
        <Badge size="lg" variant="light" leftSection={<IconPaw size={14} />} className="eyebrow">{t.eyebrow}</Badge>
        <Title order={1} className="hero-title">Zwierzakowy Fyrtel</Title>
        <Text className="hero-sub">{t.slogan}</Text>
        <Group gap="sm" mb={56}>
          <Button component="a" href="#sklep" size="md" rightSection={<IconArrowRight size={18} />}>{t.toShop}</Button>
          <Button component="a" href="#o-nas" size="md" variant="default">{t.toAbout}</Button>
        </Group>
        <Text className="overline" mb="sm">{t.pickPet}</Text>
        <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
          {pets.map(([k, Icon, title, desc]) => (
            <a key={k} href="#sklep" className={`pet ${k}`} onClick={() => onPick(k)}>
              <ThemeIcon size={56} radius="md" variant="light" color={k === 'dog' ? 'accent' : 'lime'}><Icon size={30} stroke={1.6} /></ThemeIcon>
              <div className="pet-txt">
                <Text ff="heading" fw={800} fz={22} lh={1.2}>{title}</Text>
                <Text size="sm" c="dimmed" mt={4}>{desc}</Text>
              </div>
              <span className="pet-go"><IconArrowRight size={20} /></span>
            </a>
          ))}
        </SimpleGrid>
      </Container>
    </section>
  );
}

function Strip({ t }) {
  const items = [[IconShoppingCart, t.s1, t.s1d], [IconTruckDelivery, t.s2, t.s2d], [IconRuler2, t.s3, t.s3d]];
  return (
    <Container size={1160} className="strip">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        {items.map(([Icon, title, desc]) => (
          <Paper key={title} className="feature" p="lg" withBorder>
            <Group wrap="nowrap" gap="md">
              <ThemeIcon size={46} radius="md" variant="light"><Icon size={24} stroke={1.7} /></ThemeIcon>
              <div>
                <Text ff="heading" fw={700} fz={16} lh={1.25}>{title}</Text>
                <Text size="sm" c="dimmed">{desc}</Text>
              </div>
            </Group>
          </Paper>
        ))}
      </SimpleGrid>
    </Container>
  );
}

function Shop({ t, lang, tab, setTab, cat, setCat }) {
  const { favs, toggleFav, setPreview } = useShop();
  const add = useAdd(t, lang);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('0');
  const L = lang === 'pl' ? 2 : 3;
  const items = PRODUCTS.map((p, id) => ({ p, id }))
    .filter(({ p }) => p[0] === tab && (cat === 'all' || p[1] === cat) && p[L].toLowerCase().includes(q.trim().toLowerCase()));
  if (sort === '1') items.sort((x, y) => x.p[4] - y.p[4]);
  if (sort === '2') items.sort((x, y) => y.p[4] - x.p[4]);
  return (
    <Box component="section" id="sklep" py={96} className="shop-sec">
      <Container size={1160}>
        <Text className="overline" mb={6}>{t.nShop}</Text>
        <Title order={2} fz={{ base: 28, sm: 38 }} mb="xs">{t.shopT}</Title>
        <Text c="dimmed" maw={560} mb="xl">{t.shopD}</Text>
        <div className="sheet">
          <Paper className="paper" p={{ base: 'md', sm: 'xl' }} withBorder>
            <SegmentedControl mb="md" value={tab} onChange={setTab} fullWidth size="md"
              data={[{ value: 'dog', label: <Group gap={8} justify="center" wrap="nowrap"><IconDog size={18} />{t.tDog}</Group> }, { value: 'cat', label: <Group gap={8} justify="center" wrap="nowrap"><IconCat size={18} />{t.tCat}</Group> }]} />
            <Group gap="sm" mb="md" grow preventGrowOverflow={false}>
              <TextInput placeholder={t.search} aria-label={t.search} leftSection={<IconSearch size={16} />} value={q} onChange={(e) => setQ(e.target.value)} />
              <Select aria-label={t.sort} value={sort} onChange={(v) => setSort(v ?? '0')} allowDeselect={false} maw={220}
                data={[{ value: '0', label: t.so0 }, { value: '1', label: t.so1 }, { value: '2', label: t.so2 }]} />
            </Group>
            <Chip.Group value={cat} onChange={setCat}>
              <Group gap="xs" mb="lg">
                {['all', ...CATS[tab]].map((k) => (
                  <Chip key={k} value={k} size="sm" variant="light">{k === 'all' ? t.all : t.c[k]}</Chip>
                ))}
              </Group>
            </Chip.Group>
            {items.length === 0 && <Text c="dimmed" ta="center" py="xl">{t.noRes}</Text>}
            <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md">
              {items.map(({ p, id }, i) => {
                const Icon = CAT_ICON[p[1]];
                const fav = favs.includes(id);
                return (
                  <Card key={id} withBorder padding={0} className="product" style={{ animationDelay: `${i * 45}ms` }}>
                    <Box className="ph" data-tone={i % 3} role="button" tabIndex={0} aria-label={`${t.details}: ${p[L]}`}
                      onClick={() => setPreview(id)} onKeyDown={(e) => e.key === 'Enter' && setPreview(id)}>
                      <ThemeIcon size={72} radius="lg" variant="light" color={TONES[i % 3]}><Icon size={36} stroke={1.5} /></ThemeIcon>
                      <ActionIcon className="fav" variant="default" radius="xl" size="md" color={fav ? 'red' : 'gray'} aria-label={t.fav}
                        onClick={(e) => { e.stopPropagation(); toggleFav(id); }}>
                        {fav ? <IconHeartFilled size={18} /> : <IconHeart size={18} />}
                      </ActionIcon>
                    </Box>
                    <Stack gap="sm" p="md" style={{ flex: 1 }}>
                      <Text fw={700} fz={15} lh={1.3} className="ptitle" onClick={() => setPreview(id)}>{p[L]}</Text>
                      <Group justify="space-between" mt="auto" wrap="nowrap">
                        <Text ff="heading" fw={800} fz={17}>{p[4]} zł</Text>
                        <Button size="compact-sm" leftSection={<IconShoppingCartPlus size={15} />}
                          onClick={() => add(id, VARIANTS[p[1]]?.[1] ?? '')}>{t.add}</Button>
                      </Group>
                    </Stack>
                  </Card>
                );
              })}
            </SimpleGrid>
          </Paper>
        </div>
      </Container>
    </Box>
  );
}

function About({ t }) {
  const tiles = [[IconHome, t.a1, t.a1d, 'accent'], [IconCat, t.a2, t.a2d, 'lime'], [IconMessageCircle, t.a3, t.a3d, 'teal']];
  return (
    <Box component="section" id="o-nas" className="about" py={96}>
      <Container size={1160}>
        <Text className="overline" mb={6}>{t.nAbout}</Text>
        <Title order={2} fz={{ base: 28, sm: 38 }} mb="xs">{t.aT}</Title>
        <Text maw={560} mb="xl" c="dimmed">{t.aD}</Text>
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
          {tiles.map(([Icon, title, desc, color], i) => (
            <Reveal key={title} delay={i * 100}>
              <Paper p="xl" withBorder className="tile">
                <ThemeIcon size={52} radius="md" variant="light" color={color} mb="lg"><Icon size={28} stroke={1.6} /></ThemeIcon>
                <Title order={3} fz={20} mb={8}>{title}</Title>
                <Text c="dimmed" size="sm">{desc}</Text>
              </Paper>
            </Reveal>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
}

function Footer({ t }) {
  return (
    <Box component="footer" id="kontakt" className="site-footer" py={48}>
      <Container size={1160}>
        <Group justify="space-between" align="flex-start" gap="xl">
          <Stack gap="xs" maw={320}>
            <Group gap="sm"><ThemeIcon size={34} radius="md" variant="gradient" gradient={{ from: 'accent.4', to: 'lime.5', deg: 135 }}><IconPaw size={19} /></ThemeIcon><Text ff="heading" fw={800} fz={18}>Zwierzakowy Fyrtel</Text></Group>
            <Text size="sm" c="dimmed">{t.eyebrow}. zwierzakowyfyrtel.pl</Text>
          </Stack>
          <Stack gap="xs">
            <Text className="overline">{t.nContact}</Text>
            <Text size="sm" c="dimmed">{t.cTxt}</Text>
            <Button component="a" href="mailto:kontakt@zwierzakowyfyrtel.pl" variant="light" leftSection={<IconMail size={16} />}>kontakt@zwierzakowyfyrtel.pl</Button>
          </Stack>
        </Group>
        <Text size="xs" c="dimmed" mt={40} pt="md" className="copy">© {new Date().getFullYear()} Zwierzakowy Fyrtel. {t.rights}.</Text>
      </Container>
    </Box>
  );
}

function Inner() {
  const [lang, setLang] = useLocalStorage({ key: 'zf-lang', defaultValue: 'pl' });
  const [tab, setTabRaw] = useState('dog');
  const [cat, setCat] = useState('all');
  const { count: cart } = useShop();
  const t = T[lang] ?? T.pl;
  const setTab = (v) => { setTabRaw(v); setCat('all'); };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return (
    <div id="top">
      <Header t={t} lang={lang} setLang={setLang} cart={cart} />
      <main>
        <Hero t={t} onPick={setTab} />
        <Strip t={t} />
        <Shop t={t} lang={lang} tab={tab} setTab={setTab} cat={cat} setCat={setCat} />
        <About t={t} />
      </main>
      <Footer t={t} />
      <CartDrawer t={t} lang={lang} icons={CAT_ICON} />
      <ProductModal t={t} lang={lang} icons={CAT_ICON} />
    </div>
  );
}

export default function App() {
  return (
    <ShopProvider>
      <Inner />
    </ShopProvider>
  );
}
