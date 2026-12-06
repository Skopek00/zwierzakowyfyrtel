import { useEffect, useRef, useState } from 'react';
import {
  ActionIcon, Box, Button, Card, Chip, Container, Group, Indicator, Paper, SegmentedControl,
  Select, SimpleGrid, Stack, Text, TextInput, ThemeIcon, Title, useComputedColorScheme, useMantineColorScheme,
} from '@mantine/core';
import { useLocalStorage } from '@mantine/hooks';
import {
  IconPaw, IconMoon, IconSun, IconShoppingCart, IconShoppingCartPlus, IconTruckDelivery, IconRuler2,
  IconHome, IconMessageCircle, IconBone, IconDroplet, IconLink, IconCircleDashed, IconToolsKitchen2,
  IconFish, IconStack2, IconBed, IconBallTennis, IconCat, IconHeart, IconHeartFilled, IconSearch,
} from '@tabler/icons-react';
import { T, CATS, PRODUCTS, VARIANTS } from './data';
import { ShopProvider, useAdd, useShop } from './store';
import CartDrawer from './Cart';
import ProductModal from './ProductModal';

const CAT_ICON = {
  kd: IconBone, md: IconDroplet, sm: IconLink, ob: IconCircleDashed, mi: IconToolsKitchen2, ko: IconHome,
  kk: IconFish, dr: IconStack2, le: IconBed, za: IconBallTennis,
};
const TONES = ['forest', 'yellow', 'cyan'];

/* Hand-drawn "marker" animals */
function Pen({ kind, className }) {
  return (
    <svg viewBox="0 0 120 110" className={className} fill="none" stroke="currentColor" strokeWidth="3.2"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === 'dog' ? (
        <>
          <path d="M8 88C6 56 20 34 46 30C64 27 84 32 98 48C108 58 111 74 108 88" />
          <path d="M32 34C14 30 6 52 18 68C24 62 28 48 38 38" />
          <path d="M62 56a2.5 2.5 0 1 0 .1 0" />
          <path d="M100 62c5 0 8 4 5 7c-3 3-8 2-9-2" />
          <path d="M28 88c0 14 5 18 15 18c10 0 13-7 10-18" />
          <path d="M70 88c0 12 4 16 12 16c9 0 12-6 9-16" />
        </>
      ) : (
        <>
          <path d="M14 88C9 64 18 46 40 44C62 41 82 46 92 62C98 74 97 82 94 88" />
          <path d="M24 50L20 18L44 42" />
          <path d="M78 46L92 16L98 56" />
          <path d="M42 62a2 2 0 1 0 .1 0" />
          <path d="M66 62a2 2 0 1 0 .1 0" />
          <path d="M52 72l4 4l4-4" />
          <path d="M4 66L30 70M4 78L30 76M104 68L118 64M104 78L118 80" />
          <path d="M26 88c0 13 4 17 13 17c9 0 12-6 9-17" />
          <path d="M62 88c0 12 4 16 12 16c9 0 11-6 8-16" />
        </>
      )}
    </svg>
  );
}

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

function Marquee({ t }) {
  const words = [t.c.kd, t.c.ko, t.c.dr, t.c.sm, t.c.le, t.c.mi, t.c.za, t.c.ob];
  const row = words.map((w, i) => <span key={i} className="mq-item">{w}<IconPaw size={26} /></span>);
  return <div className="marquee" aria-hidden="true"><div className="mq-track">{row}{row}</div></div>;
}

function Header({ t, lang, setLang, cart }) {
  const { setCartOpen } = useShop();
  const { setColorScheme } = useMantineColorScheme();
  const scheme = useComputedColorScheme('light', { getInitialValueInEffect: true });
  return (
    <Box component="header" className="site-header">
      <Container size={1160}>
        <Group h={68} gap="xs" wrap="nowrap">
          <Group component="a" href="#top" gap="sm" mr="auto" wrap="nowrap" className="logo">
            <ThemeIcon size={38} radius="md"><IconPaw size={22} /></ThemeIcon>
            <Title order={4} fz={20}>Zwierzakowy Fyrtel</Title>
          </Group>
          <Group gap={4} visibleFrom="sm">
            <Button component="a" href="#sklep" variant="subtle" color="gray" radius="xl" c="inherit">{t.nShop}</Button>
            <Button component="a" href="#o-nas" variant="subtle" color="gray" radius="xl" c="inherit">{t.nAbout}</Button>
            <Button component="a" href="#kontakt" variant="subtle" color="gray" radius="xl" c="inherit">{t.nContact}</Button>
          </Group>
          <Button variant="light" radius="xl" size="compact-md" onClick={() => setLang(lang === 'pl' ? 'en' : 'pl')} aria-label="Language">
            {lang === 'pl' ? 'EN' : 'PL'}
          </Button>
          <ActionIcon variant="light" radius="xl" size="lg" aria-label="Theme" onClick={() => setColorScheme(scheme === 'dark' ? 'light' : 'dark')}>
            {scheme === 'dark' ? <IconSun size={20} /> : <IconMoon size={20} />}
          </ActionIcon>
          <Indicator key={cart} className="bump" label={cart} size={18} disabled={!cart} offset={4}>
            <ActionIcon onClick={() => setCartOpen(true)} variant="light" radius="xl" size="lg" aria-label={t.cart}>
              <IconShoppingCart size={20} />
            </ActionIcon>
          </Indicator>
        </Group>
      </Container>
    </Box>
  );
}

function Hero({ t, onPick }) {
  const glow = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };
  return (
    <div className="hero">
      {['dog', 'cat'].map((k) => (
        <a key={k} href="#sklep" className={`p ${k}`} onClick={() => onPick(k)} onMouseMove={glow}>
          <span className="blob b1" /><span className="blob b2" /><span className="blob b3" />
          <Title order={1}>{k === 'dog' ? t.hDog : t.hCat}</Title>
          <Text className="sub">{k === 'dog' ? t.hDogS : t.hCatS}</Text>
          <Button component="span" className="shine" radius="xl" size="md" px={28}
            color={k === 'dog' ? 'forest' : 'lime.3'} c={k === 'dog' ? undefined : '#10281d'}>
            {t.go}
          </Button>
          <Pen kind={k} className="pen" />
        </a>
      ))}
    </div>
  );
}

function Strip({ t }) {
  const items = [[IconShoppingCart, t.s1, t.s1d], [IconTruckDelivery, t.s2, t.s2d], [IconRuler2, t.s3, t.s3d]];
  return (
    <Container size={1160} className="strip">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
        {items.map(([Icon, title, desc]) => (
          <Paper key={title} className="glass" radius="lg" p="md" withBorder shadow="lg">
            <Group wrap="nowrap">
              <ThemeIcon size={52} radius="lg" variant="light"><Icon size={28} /></ThemeIcon>
              <div>
                <Text ff="heading" fw={700} fz={18} lh={1.2}>{title}</Text>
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
    <Box component="section" id="sklep" py={84} className="shop-sec">
      <span className="blob s1" /><span className="blob s2" />
      <Container size={1160}>
        <Title order={2} className="grad" fz={{ base: 32, sm: 46 }} mb="xs">{t.shopT}</Title>
        <Text c="dimmed" maw={560} mb="xl">{t.shopD}</Text>
        <div className="sheet">
          <Pen key={tab + 'l'} kind={tab} className="peek l" />
          <Pen key={tab + 'r'} kind={tab} className="peek r" />
          <Pen key={tab + 'm'} kind={tab} className="peek l2" />
          <Paper className="paper" radius="xl" p={{ base: 'md', sm: 'xl' }}>
            <SegmentedControl radius="xl" mb="md" value={tab} onChange={setTab}
              data={[{ value: 'dog', label: t.tDog }, { value: 'cat', label: t.tCat }]} />
            <Group gap="sm" mb="md" grow preventGrowOverflow={false}>
              <TextInput radius="xl" placeholder={t.search} aria-label={t.search} leftSection={<IconSearch size={16} />} value={q} onChange={(e) => setQ(e.target.value)} />
              <Select radius="xl" aria-label={t.sort} value={sort} onChange={(v) => setSort(v ?? '0')} allowDeselect={false} maw={220}
                data={[{ value: '0', label: t.so0 }, { value: '1', label: t.so1 }, { value: '2', label: t.so2 }]} />
            </Group>
            <Chip.Group value={cat} onChange={setCat}>
              <Group gap="xs" mb="lg">
                {['all', ...CATS[tab]].map((k) => (
                  <Chip key={k} value={k} size="sm" variant="outline">{k === 'all' ? t.all : t.c[k]}</Chip>
                ))}
              </Group>
            </Chip.Group>
            {items.length === 0 && <Text c="dimmed" ta="center" py="xl">{t.noRes}</Text>}
            <SimpleGrid cols={{ base: 2, sm: 3 }} spacing="md">
              {items.map(({ p, id }, i) => {
                const Icon = CAT_ICON[p[1]];
                const fav = favs.includes(id);
                return (
                  <Card key={id} withBorder radius="lg" padding={0} className="product" style={{ animationDelay: `${i * 45}ms` }}>
                    <Box className="ph" data-tone={i % 3} role="button" tabIndex={0} aria-label={`${t.details}: ${p[L]}`}
                      onClick={() => setPreview(id)} onKeyDown={(e) => e.key === 'Enter' && setPreview(id)}>
                      <ThemeIcon size={76} radius="xl" variant="light" color={TONES[i % 3]}><Icon size={38} stroke={1.6} /></ThemeIcon>
                      <ActionIcon className="fav" variant="white" radius="xl" color={fav ? 'red' : 'gray'} aria-label={t.fav}
                        onClick={(e) => { e.stopPropagation(); toggleFav(id); }}>
                        {fav ? <IconHeartFilled size={18} /> : <IconHeart size={18} />}
                      </ActionIcon>
                    </Box>
                    <Stack gap="sm" p="md" style={{ flex: 1 }}>
                      <Text ff="heading" fw={700} fz={16} lh={1.2} className="ptitle" onClick={() => setPreview(id)}>{p[L]}</Text>
                      <Group justify="space-between" mt="auto" wrap="nowrap">
                        <Text fw={700}>{p[4]} zł</Text>
                        <Button size="compact-sm" radius="xl" leftSection={<IconShoppingCartPlus size={15} />}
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
  const tiles = [['t1', IconHome, t.a1, t.a1d], ['t2', IconCat, t.a2, t.a2d], ['t3', IconMessageCircle, t.a3, t.a3d]];
  return (
    <Box component="section" id="o-nas" className="about" py={84}>
      <span className="blob a1" /><span className="blob a2" /><span className="blob a3" />
      <Container size={1160}>
        <Title order={2} fz={{ base: 32, sm: 46 }} mb="xs" c="white">{t.aT}</Title>
        <Text maw={560} mb="xl" className="about-lead">{t.aD}</Text>
        <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
          {tiles.map(([cls, Icon, title, desc], i) => (
            <Reveal key={cls} delay={i * 120}><Paper radius={22} p="xl" className={`tile ${cls}`}>
              <Icon className="tile-icon" size={88} stroke={1.4} />
              <Title order={3} fz={25} mb={6}>{title}</Title>
              <Text maw={320}>{desc}</Text>
            </Paper></Reveal>
          ))}
        </SimpleGrid>
      </Container>
    </Box>
  );
}

function Footer({ t }) {
  return (
    <Box component="footer" id="kontakt" className="site-footer" py={44}>
      <Container size={1160}>
        <Group justify="space-between" align="flex-start">
          <Stack gap={4}>
            <Group gap="sm"><ThemeIcon size={34} radius="md"><IconPaw size={20} /></ThemeIcon><Title order={4} c="white">Zwierzakowy Fyrtel</Title></Group>
            <Text size="sm">zwierzakowyfyrtel.pl</Text>
          </Stack>
          <Text size="sm">{t.cTxt}<br />kontakt@zwierzakowyfyrtel.pl</Text>
        </Group>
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
        <Marquee t={t} />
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
