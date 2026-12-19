import type { ReactNode } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { AppShell } from '@astryxdesign/core/AppShell';
import { TopNav, TopNavHeading, TopNavItem } from '@astryxdesign/core/TopNav';
import { Section } from '@astryxdesign/core/Section';
import { VStack } from '@astryxdesign/core/VStack';
import { HStack } from '@astryxdesign/core/HStack';
import { Grid } from '@astryxdesign/core/Grid';
import { Card } from '@astryxdesign/core/Card';
import { Button } from '@astryxdesign/core/Button';
import { Text, Heading } from '@astryxdesign/core/Text';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { Table } from '@astryxdesign/core/Table';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Center } from '@astryxdesign/core/Center';
import { Overlay } from '@astryxdesign/core/Overlay';
import { themes } from '../../astryx-themes';
import type { Model, MatchRow, TeamModel } from './model';

type View = 'home' | 'club' | 'news' | 'post' | 'team' | 'sponsors' | 'contact';

interface Props {
  view: View;
  model: Model;
  teamKey?: string;
  postId?: string;
  children?: ReactNode;
}

/** The club as an app: one Astryx shell, every page a stack of sections built from the system's own parts. */
export function App({ view, model, teamKey, postId, children }: Props) {
  const m = model;
  const page =
    view === 'home' ? <Home m={m} /> :
    view === 'news' ? <News m={m} /> :
    view === 'post' ? <Post m={m} postId={postId!}>{children}</Post> :
    view === 'team' ? <TeamPage m={m} team={m.teams.find((t) => t.key === teamKey)!} /> :
    view === 'club' ? <Club m={m} /> :
    view === 'sponsors' ? <Sponsors m={m} /> :
    <Contact m={m} />;
  return (
    <Theme theme={themes.tabor} mode="light">
      <AppShell height="auto" variant="surface" mobileNav={{ breakpoint: 'none' }} topNav={<Nav m={m} />}>
        <Center axis="horizontal">
          <VStack gap={10} padding={4} width="100%" maxWidth={1200}>
            {page}
          </VStack>
        </Center>
        <Footer m={m} />
      </AppShell>
    </Theme>
  );
}

function Nav({ m }: { m: Model }) {
  return (
    <TopNav
      label={m.t.menu}
      heading={<TopNavHeading logo={<img className="club-crest" src={m.logo} alt="" width={28} height={34} />} heading={m.name} headingHref={m.home} />}
      startContent={m.nav.map((n) => <TopNavItem key={n.href} label={n.label} href={n.href} isSelected={n.current} />)}
      endContent={
        <HStack gap={3} vAlign="center">
          <Link href={m.other.href} color="secondary">{m.other.label}</Link>
          <Button label={m.t.joinUs} href={m.hrefs.contact} />
        </HStack>
      }
    />
  );
}

function Footer({ m }: { m: Model }) {
  return (
    <Section variant="muted" dividers={['top']} padding={6}>
      <Center axis="horizontal">
        <Grid columns={{ minWidth: 280 }} gap={6} width="100%" maxWidth={1200}>
          <VStack gap={1}>
            <Text weight="semibold" as="p">{m.name}</Text>
            {m.contact.addressLines.map((l) => <Text as="p" key={l}>{l}</Text>)}
            <Link href={`mailto:${m.contact.email}`}>{m.contact.email}</Link>
          </VStack>
          <HStack gap={4} wrap="wrap">
            {m.nav.slice(1).map((n) => <Link key={n.href} href={n.href} color="primary">{n.label}</Link>)}
            {m.contact.facebook && <Link href={m.contact.facebook} color="primary">Facebook</Link>}
            {m.contact.instagram && <Link href={m.contact.instagram} color="primary">Instagram</Link>}
            <Link href={m.other.href} color="primary">{m.other.label}</Link>
            <Link href={m.chooser} color="primary">{m.c.designs}</Link>
          </HStack>
          <Text type="supporting" as="p">© {m.year} {m.name}</Text>
        </Grid>
      </Center>
    </Section>
  );
}

function Hero({ m }: { m: Model }) {
  const head = (
    <VStack gap={4} hAlign="start">
      <Heading level={m.spotlight ? 2 : 1} type="display-2">{m.name}</Heading>
      <Text type="large" as="p">{m.c.heroLine}</Text>
      <HStack gap={2} wrap="wrap">
        <Button variant="primary" size="lg" label={m.t.joinUs} href={m.hrefs.contact} />
        <Button size="lg" label={m.t.aboutClub} href={m.hrefs.club} />
      </HStack>
    </VStack>
  );
  if (!m.photo) return head;
  return (
    <Overlay className="club-hero" content={head} scrim="dark" position="bottom" align="start">
      <img className="club-hero__photo" src={m.photo} alt={m.heroAlt} width={1561} height={469} fetchPriority="high" />
    </Overlay>
  );
}

/** One team on the home page: its last result and its next match, nothing else. */
function TeamMatches({ m, team }: { m: Model; team: TeamModel }) {
  const { last, next } = team;
  return (
    <VStack gap={3} hAlign="start" height="100%">
      <Heading level={2}>{team.name}</Heading>
      <Grid className="club-team__tiles" columns={{ minWidth: 200, max: 2 }} gap={4} align="stretch" width="100%">
        <Card padding={5} variant="muted">
          <VStack gap={1}>
            <Heading level={3}>{m.t.lastResult}</Heading>
            {last ? (
              <>
                <Text size="2xl" weight="semibold" as="p" hasTabularNumbers>{last.score}</Text>
                <Text as="p">{last.home} {m.t.vs} {last.away}</Text>
                <Text type="supporting" as="p">{[last.when, last.facts].filter(Boolean).join(', ')}</Text>
              </>
            ) : (
              <Text as="p" color="secondary">{m.t.noLast}</Text>
            )}
          </VStack>
        </Card>
        <Card padding={5} variant="yellow">
          <VStack gap={1}>
            <Heading level={3}>{m.t.nextMatch}</Heading>
            {next ? (
              <>
                <Text size="2xl" weight="semibold" as="p" hasTabularNumbers>{next.when}{next.time && `, ${next.time}`}</Text>
                <Text as="p">{next.home} {m.t.vs} {next.away}</Text>
                <Text type="supporting" as="p">{next.facts}</Text>
              </>
            ) : (
              <Text as="p" color="secondary">{m.t.noNext}</Text>
            )}
          </VStack>
        </Card>
      </Grid>
      <Link href={team.href} isStandalone>{m.t.teamMore}</Link>
    </VStack>
  );
}

function matchColumns(m: Model, withScore: boolean) {
  return [
    { key: 'when', header: m.c.colDate, renderCell: (r: MatchRow) => <Text hasTabularNumbers>{r.when}</Text> },
    {
      key: 'match',
      header: m.c.colMatch,
      renderCell: (r: MatchRow) => (
        <VStack gap={0}>
          <Text weight="medium">{r.home} {m.t.vs} {r.away}</Text>
          <Text type="supporting">{r.facts}</Text>
        </VStack>
      ),
    },
    withScore
      ? { key: 'score', header: m.c.colScore, align: 'end', renderCell: (r: MatchRow) => <Text weight="semibold" hasTabularNumbers>{r.score}</Text> }
      : { key: 'time', header: m.c.colTime, align: 'end', renderCell: (r: MatchRow) => <Text hasTabularNumbers>{r.time}</Text> },
  ] as any[];
}

function MatchTable({ m, rows, results }: { m: Model; rows: MatchRow[]; results?: boolean }) {
  return (
    <Table
      data={rows}
      columns={matchColumns(m, !!results)}
      idKey="id"
      emptyState={<EmptyState title={results ? m.c.noResults : m.c.noFixtures} description={results ? m.c.noResultsLine : m.c.noFixturesLine} isCompact />}
    />
  );
}

function Ranking({ m, team }: { m: Model; team: TeamModel }) {
  const col = m.t.rankCols;
  if (team.ranking.length === 0) {
    return (
      <Text as="p" color="secondary">{m.c.tableSoon}</Text>
    );
  }
  const columns: any[] = [
    { key: 'pos', header: '#', align: 'end' },
    { key: 'team', header: col.team, renderCell: (r: any) => <Text weight={r.us ? 'semibold' : 'normal'}>{r.team}</Text> },
    { key: 'played', header: col.played[0], align: 'end' },
    { key: 'won', header: col.won[0], align: 'end' },
    { key: 'drawn', header: col.drawn[0], align: 'end' },
    { key: 'lost', header: col.lost[0], align: 'end' },
    { key: 'diff', header: col.diff[0], align: 'end' },
    { key: 'points', header: col.points[0], align: 'end', renderCell: (r: any) => <Text weight="semibold" hasTabularNumbers>{r.points}</Text> },
  ];
  return (
    <VStack gap={2}>
      <Table data={team.ranking} columns={columns} idKey="team" density="compact" />
      {team.rankingUpdated && <Text type="supporting" as="p">{m.t.updated} {team.rankingUpdated}</Text>}
    </VStack>
  );
}

function PostList({ m, posts }: { m: Model; posts: Model['news'] }) {
  if (posts.length === 0) return <EmptyState title={m.c.noNews} description={m.c.noNewsLine} isCompact />;
  return (
    <List hasDividers edge="flush">
      {posts.map((p) => (
        <ListItem key={p.id} href={p.href} label={p.title} description={p.summary ? <Text type="supporting">{p.summary}</Text> : undefined} endContent={<Text type="supporting" hasTabularNumbers>{p.date}</Text>} />
      ))}
    </List>
  );
}

function Logos({ m, large }: { m: Model; large?: boolean }) {
  const cls = large ? 'club-logo__img club-logo__img--large' : 'club-logo__img';
  return (
    <HStack gap={8} wrap="wrap" vAlign="center">
      {m.sponsors.map((s) =>
        s.href ? (
          <a key={s.name} className="club-logo" href={s.href}>{s.logo ? <img className={cls} src={s.logo} alt={s.name} width={200} height={72} /> : s.name}</a>
        ) : s.logo ? (
          <img key={s.name} className={cls} src={s.logo} alt={s.name} width={200} height={72} />
        ) : (
          <Text key={s.name}>{s.name}</Text>
        ),
      )}
      {m.sponsors.length === 0 && <Text color="secondary">{m.t.noSponsors}</Text>}
    </HStack>
  );
}

function Spotlight({ m }: { m: Model }) {
  const s = m.spotlight;
  if (!s) return null;
  return (
    <Card padding={6} variant="muted">
      <Grid columns={{ minWidth: 320, max: 2 }} gap={6} align="center">
        <VStack gap={3} hAlign="start">
          <HStack gap={4}>
            {s.days.slice(0, 2).map((d) => (
              <VStack key={d.iso} gap={0} hAlign="center">
                <Text size="4xl" weight="bold" as="span" hasTabularNumbers>{d.day}</Text>
                <Text type="label" as="span">{d.month}</Text>
              </VStack>
            ))}
          </HStack>
          <Heading level={1} type="display-1">{s.title}</Heading>
          <Text type="large" as="p">{s.when}{s.time ? `, ${s.time}` : ''}{s.location ? `, ${s.location}` : ''}. {s.summary}</Text>
          <Button variant="primary" size="lg" label={s.facebook ? m.c.spotFacebook : m.c.spotMail} href={s.facebook || `mailto:${m.contact.email}`} />
        </VStack>
        {s.image && <img className="club-photo" src={s.image} alt="" width={1640} height={924} />}
      </Grid>
    </Card>
  );
}

function Home({ m }: { m: Model }) {
  return (
    <>
      <Spotlight m={m} />
      <Hero m={m} />
      <Grid columns={{ minWidth: 320, max: 2 }} gap={4} align="stretch">
        {m.teams.map((t) => <TeamMatches key={t.key} m={m} team={t} />)}
      </Grid>
      <VStack gap={4}>
        <Heading level={2}>{m.c.newsHead}</Heading>
        <PostList m={m} posts={m.news.slice(0, 4)} />
        <Link href={m.hrefs.news} isStandalone>{m.t.allPosts}</Link>
      </VStack>
      <VStack gap={4}>
        <Heading level={2}>{m.c.sponsorsHead}</Heading>
        <Logos m={m} />
        <Link href={m.hrefs.sponsors} isStandalone>{m.c.becomeSponsor}</Link>
      </VStack>
    </>
  );
}

function Club({ m }: { m: Model }) {
  const k = m.contact;
  return (
    <VStack gap={8}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">{m.t.nav.club}</Heading>
        <Text type="large" as="p">{m.description}</Text>
      </VStack>
      <Grid columns={{ minWidth: 360, max: 2 }} gap={8} align="start">
        <VStack gap={4} hAlign="start" maxWidth={640}>
          <Heading level={2}>{m.t.aboutClub}</Heading>
          {m.club.paragraphs.map((p) => <Text as="p" key={p}>{p}</Text>)}
        </VStack>
        {m.club.photo && (
          <Card padding={0}>
            <img className="club-photo" src={m.club.photo} alt={m.heroAlt} width={1561} height={469} />
          </Card>
        )}
      </Grid>
      {m.club.facts.length > 0 && (
        <VStack gap={4}>
          <Heading level={2}>{m.t.clubFacts}</Heading>
          <List hasDividers edge="flush">
            {m.club.facts.map((f) => <ListItem key={f.label} label={f.label} endContent={<Text>{f.value}</Text>} />)}
          </List>
        </VStack>
      )}
      <VStack gap={4}>
        <Heading level={2}>{m.t.clubTeams}</Heading>
        <List hasDividers edge="flush">
          {m.teams.map((t) => (
            <ListItem
              key={t.key}
              href={t.href}
              label={t.name}
              description={<Text type="supporting">{[t.facts, m.t.teamMore].filter(Boolean).join('. ')}</Text>}
            />
          ))}
        </List>
      </VStack>
      <VStack gap={2}>
        <Heading level={2}>{m.t.ground}</Heading>
        {k.addressLines.length > 0 ? (
          <>
            <Text as="p">{m.t.clubGroundLine}</Text>
            <VStack gap={0}>
              {k.addressLines.map((l) => <Text as="p" key={l}>{l}</Text>)}
            </VStack>
            {k.mapLink && <Link href={k.mapLink} isStandalone>{m.t.openMaps}</Link>}
          </>
        ) : (
          <Text as="p" color="secondary">{m.t.addressSoon}</Text>
        )}
      </VStack>
      <Card variant="muted" padding={5} maxWidth={640}>
        <VStack gap={3} hAlign="start">
          <Heading level={2}>{m.t.clubJoin}</Heading>
          <Button variant="primary" label={m.t.joinUs} href={m.hrefs.contact} />
        </VStack>
      </Card>
    </VStack>
  );
}

function News({ m }: { m: Model }) {
  return (
    <VStack gap={6}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">{m.t.nav.news}</Heading>
        <Text type="large" as="p">{m.t.newsIntro}</Text>
      </VStack>
      <PostList m={m} posts={m.news} />
    </VStack>
  );
}

function Post({ m, postId, children }: { m: Model; postId: string; children?: ReactNode }) {
  const p = m.news.find((x) => x.id === postId)!;
  const others = m.news.filter((x) => x.id !== postId).slice(0, 3);
  const upcoming = m.teams.filter((t) => t.next);
  return (
    <VStack gap={6}>
      <VStack gap={3} maxWidth={880}>
        <Heading level={1} type="display-2">{p.title}</Heading>
        {p.summary && <Text className="club-post__lead" type="large" as="p" textWrap="pretty">{p.summary}</Text>}
        <Text type="supporting" as="p" hasTabularNumbers><time dateTime={p.dateIso}>{p.date}</time></Text>
      </VStack>
      <Grid className="club-post" gap={10} align="start">
        <VStack gap={6} hAlign="start">
          {p.image && (
            <Card padding={0} width="100%">
              <img className="club-photo" src={p.image} alt="" width={1200} height={800} />
            </Card>
          )}
          {m.lang === 'en' && !p.english && <Text as="p" color="secondary">{m.t.onlyDutch}</Text>}
          <Section variant="transparent" padding={0}>
            <article className="club-prose" lang={p.english ? undefined : 'nl'}>{children}</article>
          </Section>
          <Link href={m.hrefs.news} isStandalone>{m.t.backToNews}</Link>
        </VStack>
        <VStack as="aside" className="club-post__aside" gap={8}>
          <Card className="club-post__brief" padding={5} variant="muted">
            <VStack gap={2}>
              <Heading level={2}>{m.t.inBrief}</Heading>
              {p.summary && <Text as="p">{p.summary}</Text>}
              <Text type="supporting" as="p" hasTabularNumbers><time dateTime={p.dateIso}>{p.date}</time></Text>
            </VStack>
          </Card>
          {upcoming.length > 0 && (
            <VStack gap={3}>
              <Heading level={2}>{m.t.nextMatches}</Heading>
              {upcoming.map((t) => {
                const n = t.next!;
                return (
                  <Card key={t.key} padding={5} variant="yellow">
                    <VStack gap={1} hAlign="start">
                      <Heading level={3}>{t.name}</Heading>
                      <Text size="xl" weight="semibold" as="p" hasTabularNumbers><time dateTime={n.dateIso}>{n.when}{n.time && `, ${n.time}`}</time></Text>
                      <Text as="p">{n.home} {m.t.vs} {n.away}</Text>
                      {n.facts && <Text type="supporting" as="p">{n.facts}</Text>}
                      <Link href={t.href} isStandalone>{m.t.teamMore}</Link>
                    </VStack>
                  </Card>
                );
              })}
            </VStack>
          )}
          <VStack gap={3} hAlign="start">
            {others.length > 0 && (
              <>
                <Heading level={2}>{m.t.moreNews}</Heading>
                <List hasDividers edge="flush">
                  {others.map((o) => (
                    <ListItem key={o.id} href={o.href} label={o.title} description={<Text type="supporting" hasTabularNumbers><time dateTime={o.dateIso}>{o.date}</time></Text>} />
                  ))}
                </List>
              </>
            )}
            <Link href={m.hrefs.news} isStandalone>{m.t.allPosts}</Link>
          </VStack>
        </VStack>
      </Grid>
    </VStack>
  );
}

function TeamPage({ m, team }: { m: Model; team: TeamModel }) {
  return (
    <VStack gap={8}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">{team.name}</Heading>
        <Text type="large" as="p">{team.facts || team.countLabel}</Text>
      </VStack>
      {team.photo ? (
        <Card padding={0}>
          <img className="club-photo" src={team.photo} alt={`${m.t.teamPhoto} ${team.name}`} width={1600} height={900} />
        </Card>
      ) : (
        <Card variant="muted" padding={8}>
          <Center>
            <Text as="p" color="secondary">{m.t.teamPhotoSoon}</Text>
          </Center>
        </Card>
      )}
      {team.intro && <Text type="large" as="p">{team.intro}</Text>}
      <VStack gap={4}>
        <Heading level={2}>{m.t.squad}</Heading>
        {team.groups.length === 0 && <Text as="p" color="secondary">{m.c.squadSoon}</Text>}
        {team.groups.map((g) => (
          <VStack key={g.title} gap={2}>
            <Heading level={3}>{g.title}</Heading>
            <Grid columns={{ minWidth: 200 }} gap={2}>
              {g.players.map((p) => (
                <HStack key={p.name} gap={2} vAlign="center">
                  <Avatar name={p.name} src={p.photo ?? undefined} size="sm" tooltip={false} />
                  <Text>{p.name}</Text>
                </HStack>
              ))}
            </Grid>
          </VStack>
        ))}
      </VStack>
      <VStack gap={4}>
        <Heading level={2}>{m.t.calendar}</Heading>
        <MatchTable m={m} rows={team.upcoming} />
      </VStack>
      <VStack gap={4}>
        <Heading level={2}>{m.t.results}</Heading>
        <MatchTable m={m} rows={team.results} results />
      </VStack>
      <VStack gap={4}>
        <Heading level={2}>{m.t.ranking}</Heading>
        <Ranking m={m} team={team} />
        <Link href={team.rbfa} isStandalone>{m.c.rbfa}</Link>
      </VStack>
    </VStack>
  );
}

function Sponsors({ m }: { m: Model }) {
  return (
    <VStack gap={8}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">{m.t.nav.sponsors}</Heading>
        <Text type="large" as="p">{m.t.sponsorsIntro}</Text>
      </VStack>
      <Logos m={m} large />
      <Card variant="muted" padding={5} maxWidth={640}>
        <VStack gap={2}>
          <Heading level={2}>{m.t.becomeTitle}</Heading>
          <Text as="p">
            {m.t.become[0]}<Link href={m.hrefs.contact}>{m.t.become[1]}</Link>{m.t.become[2]}
          </Text>
        </VStack>
      </Card>
    </VStack>
  );
}

function Contact({ m }: { m: Model }) {
  const k = m.contact;
  return (
    <VStack gap={8}>
      <VStack gap={2}>
        <Heading level={1} type="display-2">{m.t.nav.contact}</Heading>
        <Text type="large" as="p">{m.t.contactIntro}</Text>
      </VStack>
      <Grid columns={{ minWidth: 360, max: 2 }} gap={8} align="start">
        <VStack gap={4}>
          <Heading level={2}>{m.t.talk}</Heading>
          <List hasDividers edge="flush">
            {k.email && <ListItem label={m.t.email} description={<Link href={`mailto:${k.email}`}>{k.email}</Link>} />}
            {k.phone && <ListItem label={m.t.phone} description={<Link href={`tel:${k.phone.replace(/\s+/g, '')}`}>{k.phone}</Link>} />}
            <ListItem label={m.c.address} description={<Text type="supporting">{k.addressFlat}</Text>} />
            {k.facebook && <ListItem label="Facebook" description={<Link href={k.facebook}>{m.t.fbMessage}</Link>} />}
            {k.instagram && <ListItem label="Instagram" description={<Link href={k.instagram}>{m.t.igFollow}</Link>} />}
          </List>
          <HStack gap={2}>
            <Button variant="primary" label={m.c.mail} href={`mailto:${k.email}`} />
          </HStack>
        </VStack>
        <VStack gap={2}>
          <Heading level={2}>{m.t.ground}</Heading>
          {k.mapEmbed ? (
            <Card padding={0}>
              <iframe className="club-map" src={k.mapEmbed} title={m.t.mapTitle} width={800} height={440} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            </Card>
          ) : (
            <Text as="p" color="secondary">{m.t.addressSoon}</Text>
          )}
          {k.mapLink && <Link href={k.mapLink} isStandalone>{m.c.openMaps}</Link>}
        </VStack>
      </Grid>
    </VStack>
  );
}
