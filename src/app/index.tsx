import { BlurTargetView } from 'expo-blur';
import { SymbolView } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CookingMode } from '../components/cooking-mode';
import { DishCard } from '../components/dish-card';
import { FlyToCart } from '../components/fly-to-cart';
import { GroceryList } from '../components/grocery-list';
import { IngredientPanel } from '../components/ingredient-panel';
import { MarketPrices } from '../components/market-prices';
import { DEFAULT_PROFILE, isBlocked, Personalize, rank } from '../components/personalize';
import { areaOf, costOf, toStore, totalText, type Store } from '../components/prices';
import { RECIPES } from '../components/recipes';
import { ReelIcon } from '../components/reel-icon';
import { SearchPage } from '../components/search-page';
import { useLivePrices } from '../hooks/use-live-prices';
import { useSaved } from '../hooks/use-saved';

const TABS = [
  { name: 'Market list', icon: { ios: 'tag', android: 'sell', web: 'sell' } },
  { name: 'Cook', icon: { ios: 'fork.knife', android: 'restaurant', web: 'restaurant' } },
  { name: 'Personalize', icon: { ios: 'person', android: 'person', web: 'person' } },
] as const;

export default function HomeScreen() {
  useLivePrices();
  const [tab, setTab] = useState<string>('Cook');
  // The tapped tab lights up at once. Its screen is drawn just after the spinner appears.
  const [shown, setShown] = useState<string>('Cook');
  useEffect(() => {
    if (shown === tab) return;
    const timer = setTimeout(() => setShown(tab), 80);
    return () => clearTimeout(timer);
  }, [tab, shown]);
  const [selected, setSelected] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [jump, setJump] = useState(0);
  const [dish, setDish] = useState(0);
  const [page, setPage] = useState({ w: 0, h: 0 });
  const [area, setArea] = useState(0);
  const [showList, setShowList] = useState(false);
  const [flying, setFlying] = useState<{ icon: string; x: number; y: number } | null>(null);
  const root = useRef<View>(null);
  const [scrollY] = useState(() => new Animated.Value(0));
  const cart = useRef<View>(null);
  const [cooking, setCooking] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [have, setHave] = useSaved<Record<string, boolean>>('have:chicken-pork-adobo', {});
  const [list, setList] = useSaved<string[]>('grocery-list', []);
  const [picked, setPicked] = useSaved<Record<string, { amount: string; store: Store }>>('grocery-info', {});
  const [profile, setProfile] = useSaved('profile-v2', DEFAULT_PROFILE);
  const [prefs, setPrefs] = useSaved<string[]>('prefs', []);
  const blurTarget = useRef<View>(null);
  const feed = rank(prefs, profile);
  const recipe = feed[dish] ?? feed[0];
  const names = recipe.items.map((x) => x.title);
  const cardHeight = area - 8;
  const tip = isBlocked(recipe, prefs) ? 'No dish matches your diet yet. Check the ingredients.' : '';
  // A new profile changes the order, so start from the top match.
  const restart = () => {
    setDish(0);
    scrollY.setValue(0);
  };

  const without = (name: string) => list.filter((n) => n !== name);

  // Marking as "have" also takes the item off the grocery list.
  function toggleHave(name: string) {
    if (!have[name]) setList(without(name));
    setHave({ ...have, [name]: !have[name] });
  }

  const ALL = RECIPES.flatMap((r) => r.items);
  // The current dish's amount comes first, then any dish that uses the ingredient.
  const itemFor = (name: string) => recipe.items.find((x) => x.title === name) ?? ALL.find((x) => x.title === name);
  const details = (name: string) => ({
    amount: picked[name]?.amount ?? itemFor(name)?.amount ?? '',
    store: toStore(picked[name]?.store),
  });
  // Palengke averages follow the region picked in Personalize.
  const priceArea = areaOf(profile.regions);

  // Adding closes the panel, then the ingredient flies into the grocery icon.
  function toggleList(name: string, store: Store) {
    if (list.includes(name)) return setList(without(name));
    setList([...list, name]);
    setPicked({ ...picked, [name]: { amount: itemFor(name)?.amount ?? '', store } });
    setSelected(null);
    const icon = itemFor(name)?.icon ?? '🛒';
    root.current?.measureInWindow((rx, ry) =>
      cart.current?.measureInWindow((x, y) => setFlying({ icon, x: x - rx, y: y - ry }))
    );
  }

  return (
    <View ref={root} collapsable={false} style={styles.screen}>
      <BlurTargetView ref={blurTarget} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          {shown !== tab ? (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color="#3d6b78" />
              <Text style={styles.hint}>Loading…</Text>
            </View>
          ) : shown !== 'Cook' ? (
            <ScrollView contentContainerStyle={styles.content}>
              {shown === 'Market list' ? <MarketPrices /> : <Personalize
                diets={prefs}
                onDiets={(d) => { setPrefs(d); restart(); }}
                profile={profile}
                onProfile={(p) => { setProfile(p); restart(); }}
              />}
            </ScrollView>
          ) : (
            <View style={styles.screen} onLayout={(e) => setPage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
              {page.h > 0 && (
                  <View style={[styles.page, { height: page.h }]}>
                    <View style={styles.titleRow}>
                      <Text style={styles.greeting} numberOfLines={1} adjustsFontSizeToFit>Ano ulam today?</Text>
                      <Pressable hitSlop={10} style={styles.round} accessibilityLabel="Search" onPress={() => setSearching(true)}>
                        <SymbolView name={{ ios: 'magnifyingglass', android: 'search', web: 'search' }} size={22} tintColor="#1f2a30" />
                      </Pressable>
                      <Pressable hitSlop={10} style={styles.round} accessibilityLabel="Grocery list" onPress={() => setShowList(true)}>
                        <View ref={cart} collapsable={false}>
                          <SymbolView name={{ ios: 'cart', android: 'shopping_cart', web: 'shopping_cart' }} size={22} tintColor="#1f2a30" />
                        </View>
                        {list.length > 0 && <Text style={styles.badge}>{list.length}</Text>}
                      </Pressable>
                    </View>
                    {tip !== '' && <Text style={styles.tip} numberOfLines={2}>{tip}</Text>}

                    <View style={styles.area} onLayout={(e) => setArea(e.nativeEvent.layout.height)}>
                      {cardHeight > 0 && (
                        <Animated.ScrollView
                          pagingEnabled
                          bounces={false}
                          overScrollMode="never"
                          showsVerticalScrollIndicator={false}
                          contentOffset={{ x: 0, y: dish * area }}
                          onMomentumScrollEnd={(e) => setDish(Math.round(e.nativeEvent.contentOffset.y / area))}
                          scrollEventThrottle={16}
                          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
                          key={jump}
                        >
                          {feed.map((r) => (
                            <View key={r.name} style={[styles.slide, { height: area }]}>
                              <DishCard
                                recipe={r}
                                width={page.w - 32}
                                height={cardHeight}
                                have={have}
                                onOpen={setSelected}
                                onToggle={toggleHave}
                                total={totalText(
                                  r.items
                                    .filter((x) => !have[x.title])
                                    .map((x) => costOf(x.title, x.amount, list.includes(x.title) ? details(x.title).store : 'Palengke', priceArea))
                                )}
                                onCook={() => (r.items.every((x) => have[x.title]) ? setCooking(true) : setConfirm(true))}
                              />
                            </View>
                          ))}
                        </Animated.ScrollView>
                      )}
                    </View>

                  </View>
              )}
            </View>
          )}
          <View style={styles.nav}>
            {TABS.map((t) => {
              const color = tab === t.name ? '#3d6b78' : '#7b8a91';
              return (
                <Pressable key={t.name} style={({ pressed }) => [styles.navItem, pressed && { opacity: 0.4 }]} onPress={() => setTab(t.name)}>
                  {t.name === 'Cook' ? (
                    <ReelIcon recipes={feed} scrollY={scrollY} pageHeight={area} />
                  ) : (
                    <SymbolView name={t.icon} size={24} tintColor={color} />
                  )}
                  <Text style={{ color, fontSize: 12 }}>{t.name === 'Cook' ? 'Foods' : t.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </SafeAreaView>
      </BlurTargetView>

      {showList && (
        <GroceryList area={priceArea} details={details} onStore={(n, store) => setPicked({ ...picked, [n]: { ...details(n), store } })} items={list} onBought={toggleHave} onRemove={(n) => setList(without(n))} onClose={() => setShowList(false)} />
      )}
      {searching && (
        <SearchPage
          onClose={() => setSearching(false)}
          onDish={(i) => {
            const found = Math.max(0, feed.indexOf(RECIPES[i]));
            setDish(found);
            setJump(jump + 1);
            scrollY.setValue(found * area);
            setSearching(false);
          }}
          onIngredient={(n) => {
            setSearching(false);
            setSelected(n);
          }}
        />
      )}

      <IngredientPanel
        area={priceArea}
        blurTarget={blurTarget}
        name={selected}
        have={selected ? !!have[selected] : false}
        listed={selected ? list.includes(selected) : false}
        onToggleHave={() => selected && toggleHave(selected)}
        onToggleList={(store) => selected && toggleList(selected, store)}
        icon={itemFor(selected ?? '')?.icon ?? ''}
        amount={itemFor(selected ?? '')?.amount ?? ''}
        onClose={() => setSelected(null)}
      />

      {confirm && (
        <View style={styles.confirm}>
          <View style={styles.card}>
            <Text style={styles.dark}>Have everything?</Text>
            <Text style={styles.hint}>Including {recipe.pantry}.</Text>
            <Pressable
              style={styles.primary}
              onPress={() => {
                setHave({ ...have, ...Object.fromEntries(names.map((n) => [n, true])) });
                setList(list.filter((n) => !names.includes(n)));
                setConfirm(false);
                setCooking(true);
              }}
            >
              <Text style={styles.white}>I have it all, let’s cook</Text>
            </Pressable>
            <Pressable onPress={() => setConfirm(false)}>
              <Text style={styles.hint}>Not yet</Text>
            </Pressable>
          </View>
        </View>
      )}
      {flying && <FlyToCart icon={flying.icon} to={flying} onDone={() => setFlying(null)} />}
      {cooking && <CookingMode steps={recipe.steps} onClose={() => setCooking(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f2f7f8' },
  content: { padding: 16, gap: 10 },
  page: { padding: 16, gap: 8, alignItems: 'center' },
  area: { flex: 1, alignSelf: 'stretch', marginHorizontal: -16, justifyContent: 'center' },
  slide: { alignItems: 'center', justifyContent: 'center' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  badge: { position: 'absolute', top: -6, right: -8, minWidth: 18, textAlign: 'center', borderRadius: 9, overflow: 'hidden', backgroundColor: '#16a34a', color: '#fff', fontSize: 12 },
  titleRow: { alignSelf: 'stretch', flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: 12 },
  greeting: { flex: 1, fontSize: 24, fontWeight: '700', color: '#1f2a30' },
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  chip: { backgroundColor: '#e4eef1', borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
  dark: { color: '#1f2a30' },
  tip: { color: '#92400e' },
  hint: { color: '#7b8a91', textAlign: 'center' },
  primary: { alignSelf: 'stretch', backgroundColor: '#3d6b78', borderRadius: 12, padding: 16, alignItems: 'center' },
  white: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  nav: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#dbe6e9' },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingVertical: 8, gap: 2 },
  confirm: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#f2f7f8', borderRadius: 20, padding: 20, gap: 14 },
});