import { useEffect, useRef, useState, type ReactNode } from 'react'

const assets = '/assets'
const tabs = [
  ['dashboard', 'Dashboard', '8b1206923598add5', '638326c6ec274563'],
  ['calendar', 'Calendar', '43fe94a82ceebae2', '30e699b38da5cbdc'],
  ['todo', 'To Do', '587c71bf8ed7615c', 'f28380352d5fef78'],
  ['notifications', 'Notifications', 'ba08be42d30775ed', '95363ed424d1ed8b'],
  ['inbox', 'Inbox', '6f8c9f01d70fcd1c', 'dc7c78d2b2d88768'],
] as const

type Work = [title: string, kind: string, earned: number, possible: number]
type Course = {
  id: string; title: string; code: string; kind: string; description: string; theme: string;
  icons: string[]; day: number; messageDay: number; announcement: string; sender: string;
  note: string; modules: string[]; work: Work[];
}

const courses: Course[] = [
  {
    id: 'biology', title: 'Biology 200L', code: 'BIO 200L', kind: 'Laboratory',
    description: 'Practice core lab techniques and connect observations to biological concepts.',
    theme: 'bg-[#eaf5ef] text-[#215c49]', day: 18, messageDay: 17,
    icons: ['9a44b8b8e3442d52', 'bc8c7dabf3416898', 'cbef04e1b22d1ed3', '6186b08015a0aeb8', '1060257f1fd57527', 'e17fe416f49a5996', 'cd39a9b3e4549542', '6d72087a25fb1145', 'dfb9bba484a34e28', 'e8522952f1bf059d'],
    announcement: 'Preparing for the microscopy lab', sender: 'Biology lab team',
    note: 'Review the microscope setup and bring your lab notes. Record your observations before you begin the lab report.',
    modules: ['Microscopy and lab techniques', 'Cells and membranes', 'Genetics'],
    work: [['Microscopy lab report', 'Lab report', 18, 25], ['Osmosis & diffusion worksheet', 'Worksheet', 12, 20], ['Genetics lab questions', 'Assignment', 25, 30], ['Cells & membranes quiz', 'Quiz', 35, 50], ['Lab practical 1', 'Practical test', 70, 100], ['Lab practical 2', 'Practical test', 78, 125], ['Final lab exam', 'Exam', 102, 150]],
  },
  {
    id: 'chemistry', title: 'Chemistry 100', code: 'CHEM 100', kind: 'Lecture',
    description: 'Explore matter, chemical reactions, and the calculations that connect them.',
    theme: 'bg-[#eaf0fb] text-[#294b83]', day: 21, messageDay: 16,
    icons: ['c8d6b10b1f151e7e', '1e042bd6ea0e69f4', '1d9d80c33991d64d', '915fa19744ea2cfb', '80a2dbe7e5952b29', '60a0487c0263d7d0', '800e44c2d5c4f005', 'fdbb1dd61eb33e21', '60d0752c89fae4ca', 'abe19201571f56ab'],
    announcement: 'Practice problems for the next quiz', sender: 'Chemistry course team',
    note: 'Practice balancing equations and converting between moles and mass. Show your units at each step.',
    modules: ['Matter and atomic structure', 'Periodic trends', 'Reactions and stoichiometry'],
    work: [['Stoichiometry problem set', 'Problem set', 23, 30], ['Atomic structure quiz', 'Quiz', 11, 15], ['Chemical reactions worksheet', 'Worksheet', 27, 35], ['Periodic trends quiz', 'Quiz', 36, 50], ['Test 1: Matter & atomic structure', 'Test', 79, 100], ['Test 2: Reactions & stoichiometry', 'Test', 83, 120], ['Cumulative final exam', 'Exam', 106, 150]],
  },
  {
    id: 'statistics', title: 'Statistics 100', code: 'STAT 100', kind: 'Lecture',
    description: 'Summarize data, reason about uncertainty, and interpret statistical results.',
    theme: 'bg-[#f1ebf8] text-[#654780]', day: 23, messageDay: 15,
    icons: ['902ee07af0b4eebd', 'a965ca45ae73b9a4', 'a63b7fcca57069a4', '30843cdb55f47597', '75592435edbfa34c', '35060aa647b9cb26', '64100f14a3d75a7c', '293f8ffb0a8a5d13', 'e9df6ece6fc6e064', '60ac5f858742ba74'],
    announcement: 'Notes on the mini-project', sender: 'Statistics course team',
    note: 'Describe your sample, include a clear graph, and explain what your confidence interval means in context.',
    modules: ['Descriptive statistics', 'Probability', 'Sampling and confidence intervals'],
    work: [['Descriptive statistics practice', 'Practice set', 18, 20], ['Confidence interval mini-project', 'Project', 30, 35], ['Probability worksheet', 'Worksheet', 25, 30], ['Sampling distributions quiz', 'Quiz', 40, 50], ['Test 1: Descriptive statistics', 'Test', 87, 100], ['Test 2: Probability & sampling', 'Test', 97, 115], ['Cumulative final exam', 'Exam', 118, 150]],
  },
]

const term = 'Fall 2026'
const sampleYear = 2026
const sampleMonth = 11
const dateFor = (day: number) => new Date(sampleYear, sampleMonth, day)
const due = (c: Course, long = false) => dateFor(c.day).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', ...(long ? { year: 'numeric' } : {}) })
const points = (c: Course) => c.work.reduce(([earned, possible], [, , e, p]) => [earned + e, possible + p], [0, 0])
const total = (c: Course) => points(c).join(' / ')
const grade = (c: Course) => { const [earned, possible] = points(c); return `${Math.round(earned / possible * 100)}%` }
const to = (page: string, course?: Course, index?: number) => `#/${page}${course ? `/${course.id}` : ''}${index === undefined ? '' : `/${index}`}`
const panel = 'rounded-[15px] border border-line bg-white'
const body = 'text-[14px]/[18px] text-muted'
const minor = 'text-[12px]/[16px] text-muted'
const red = 'bg-[#f9edf0] text-[#8e1934]'

function Icon({ name }: { name: string }) {
  const [failed, setFailed] = useState(false)
  return failed
    ? <span aria-hidden="true" className="shrink-0">·</span>
    : <img src={`${assets}/${name}.svg`} alt="" onError={() => setFailed(true)} className="block max-w-none shrink-0" />
}

function Badge({ children, style = red }: { children: ReactNode; style?: string }) {
  return <span className={`shrink-0 rounded-full px-[9px] py-1 font-semi text-[11px]/[15px] font-semibold ${style}`}>{children}</span>
}

function Heading({ title, sub, badge }: { title: string; sub?: string; badge?: string }) {
  return <div className="flex flex-col gap-[3px]">
    <div className="flex flex-wrap items-center justify-between gap-x-2">
      <h1 data-page-heading tabIndex={-1} className="font-bold-face text-[31px]/[40px] font-bold">{title}</h1>
      {badge && <Badge>{badge}</Badge>}
    </div>
    {sub && <p className={body}>{sub}</p>}
  </div>
}

function SectionTitle({ children, aside }: { children: ReactNode; aside?: string }) {
  return <div className="flex flex-wrap items-center justify-between gap-x-2">
    <h2 className="font-bold-face text-[18px]/[24px] font-bold">{children}</h2>
    {aside && <span className={`${minor} font-medium-face font-medium`}>{aside}</span>}
  </div>
}

function Rows({ children }: { children: ReactNode }) {
  return <div className={`${panel} divide-y divide-line`}>{children}</div>
}

function Row({ href, title, sub, icon, theme, end }: {
  href: string; title: string; sub: string; icon: string; theme: string; end?: string;
}) {
  return <a href={href} className="flex min-h-[60px] items-center gap-3 rounded-[14px] px-[13px] py-[10px] hover:bg-slate-50 focus-visible:relative focus-visible:z-10">
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${theme}`}><Icon name={icon} /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-semi text-[15px]/[20px] font-semibold">{title}</span>
      <span className={`mt-[2px] block whitespace-pre-wrap ${minor}`}>{sub}</span>
    </span>
    {end && <span className={`whitespace-nowrap bg-transparent font-bold-face text-[15px]/[20px] font-bold ${theme}`}>{end}</span>}
    <Icon name="4efec2e6302fd3e5" />
  </a>
}

function DueRows({ list }: { list: Course[] }) {
  return <Rows>{list.map(c => <Row key={c.id} href={to('assignment', c, 0)} title={c.work[0][0]} sub={`${c.title} · ${due(c)}`} icon={c.icons[3]} theme={c.theme} />)}</Rows>
}

function Back({ href, children }: { href: string; children: ReactNode }) {
  return <a className="flex min-h-11 w-fit items-center gap-1 rounded text-[14px]/[18px] font-semibold text-[#8e1934] font-semi" href={href}><Icon name="ec31544c94253220" />{children}</a>
}

function Dashboard() {
  return <>
    <Heading title="Dashboard" sub="Your classes and what’s coming up." badge={term} />
    <div className="grid gap-3 md:grid-cols-2 md:gap-x-5">
      <section className="grid content-start gap-3">
        <SectionTitle aside={`${courses.length} enrolled`}>Courses</SectionTitle>
        <Rows>{courses.map(c => <Row key={c.id} href={to('course', c)} title={c.title} sub={`${c.code}  ·  ${c.kind}`} icon={c.icons[0]} theme={c.theme} />)}</Rows>
      </section>
      <section className="grid content-start gap-3">
        <SectionTitle aside="Sample scores">Grade snapshot</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {courses.map(c => <a key={c.id} href={to('grades', c)} className={`min-h-[85px] rounded-[15px] border border-line px-[10px] py-[10px] font-bold-face font-bold hover:border-current ${c.theme}`}>
            <span className="block text-[10px]/[13px]">{c.code}</span>
            <span className="mt-1 flex flex-wrap items-center justify-between gap-x-0.5 text-[23px]/[30px]">{grade(c)}<Icon name={c.icons[8]} /></span>
          </a>)}
        </div>
      </section>
      <section className="grid content-start gap-3 md:col-start-2 md:row-start-2">
        <SectionTitle aside={`Dec ${courses[0].day}`}>Up next</SectionTitle>
        <DueRows list={courses.slice(0, 1)} />
      </section>
    </div>
  </>
}

function Calendar() {
  const offset = dateFor(1).getDay()
  const days = new Date(sampleYear, sampleMonth + 1, 0).getDate()
  return <>
    <Heading title="Calendar" sub="Sample course dates and deadlines." />
    <div className="grid gap-3 md:grid-cols-2 md:items-start md:gap-5">
      <section className={`${panel} px-[8px] pt-[12px] pb-[9px]`}>
        <div className="flex flex-wrap items-center justify-between gap-x-2 px-[6px]">
          <h2 className="font-bold-face text-[19px]/[24px] font-bold">{dateFor(1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
          <Badge>{term}</Badge>
        </div>
        <div className="mt-[7px] grid grid-cols-7 gap-y-1 text-center">
          {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map(day => <span key={day} className="font-bold-face text-[9px]/[13px] font-bold text-muted">{day}</span>)}
          {Array.from({ length: offset }, (_, i) => <span key={`empty-${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const day = i + 1, c = courses.find(item => item.day === day)
            return c ? <a key={day} href={to('assignment', c, 0)} aria-label={`${due(c)}: ${c.work[0][0]}`} className={`mx-px flex h-11 flex-col items-center justify-center gap-px rounded-[9px] font-bold-face text-[13px] font-bold ${c.theme}`}>{day}<Icon name={c.icons[7]} /></a>
              : <span key={day} className="grid h-11 place-items-center font-medium-face text-[13px] font-medium">{day}</span>
          })}
        </div>
      </section>
      <section className="grid gap-3">
        <SectionTitle aside={`${courses.length} sample events`}>Upcoming</SectionTitle>
        <DueRows list={courses} />
      </section>
    </div>
  </>
}

const navigation = [
  ['modules', 'Modules', '3 sample modules', 2],
  ['assignments', 'Assignments', '2 featured assignments', 3],
  ['announcements', 'Announcements', '1 course announcement', 4],
  ['grades', 'Grades', '', 5],
] as const

function CourseHome({ c }: { c: Course }) {
  return <>
    <Back href={to('dashboard')}>Dashboard</Back>
    <Heading title={c.title} />
    <section className={`rounded-[16px] p-[17px] ${c.theme}`}>
      <div className="flex items-center gap-[9px]">
        <span className="grid size-[37px] shrink-0 place-items-center rounded-xl bg-white"><Icon name={c.icons[1]} /></span>
        <strong className="flex-1 font-bold-face text-[12px]/[16px] font-bold">{c.code}</strong>
        <Badge style="bg-white">{c.kind}</Badge>
      </div>
      <p className="mt-2 text-[14px]/[18px]">{c.description}</p>
    </section>
    <SectionTitle>Course navigation</SectionTitle>
    <Rows>{navigation.map(([path, title, sub, i]) => <Row key={path} href={to(path, c)} title={title} sub={path === 'grades' ? `${total(c)} points` : sub} icon={c.icons[i]} theme={c.theme} end={path === 'grades' ? grade(c) : undefined} />)}</Rows>
    <SectionTitle>Up next</SectionTitle>
    <DueRows list={[c]} />
  </>
}

function Grades({ c }: { c: Course }) {
  return <>
    <Back href={to('course', c)}>{c.title}</Back>
    <Heading title="Grades" sub={c.title} />
    <section className={`flex flex-wrap items-center justify-between gap-2 rounded-[15px] px-[15px] py-[11px] ${c.theme}`}>
      <div>
        <p className="font-bold-face text-[10px]/[13px] font-bold">OVERALL GRADE · SAMPLE</p>
        <p className="font-medium-face text-[13px]/[18px] font-medium">{total(c)} points earned</p>
      </div>
      <strong className="font-bold-face text-[31px]/[40px] font-bold">{grade(c)}</strong>
    </section>
    <SectionTitle aside={`${c.work.length} items`}>Graded work</SectionTitle>
    <Rows>{c.work.map(([name, kind, earned, possible]) => <div key={name} className="flex min-h-[48px] items-center justify-between gap-3 px-3 py-[6px]">
      <div className="min-w-0"><p className="font-semi text-[13px]/[18px] font-semibold">{name}</p><p className="mt-0.5 text-[11px]/[14px] text-muted">{kind}</p></div>
      <strong className={`shrink-0 bg-transparent font-bold-face text-[13px]/[18px] font-bold ${c.theme}`}>{earned} / {possible}</strong>
    </div>)}</Rows>
    <div className="grid grid-cols-2 gap-[6px]">
      {courses.filter(other => other !== c).map(other => <a key={other.id} href={to('grades', other)} className={`${panel} flex min-h-11 items-center gap-1 rounded-xl px-[9px] hover:bg-slate-50`}>
        <span className="flex-1 font-semi text-[10px]/[13px] font-semibold text-muted">{other.code}</span>
        <strong className={`bg-transparent font-bold-face text-[12px]/[16px] font-bold ${other.theme}`}>{grade(other)}</strong>
        <Icon name={other.icons[9]} />
      </a>)}
    </div>
  </>
}

function Assignment({ c, index }: { c: Course; index: number }) {
  const [name, kind, , possible] = c.work[index]
  return <>
    <Back href={to('assignments', c)}>Assignments</Back>
    <Heading title="Assignment" sub={c.title} badge="Sample" />
    <section className={`${panel} grid gap-[10px] p-4`}>
      <span className={`grid size-[42px] place-items-center rounded-xl ${c.theme}`}><Icon name={c.icons[3]} /></span>
      <h2 className="font-bold-face text-[22px]/[28px] font-bold">{name}</h2>
      <p className="font-medium-face text-[13px]/[17px] font-medium text-muted">{kind} · {possible} pts</p>
      <div className="grid gap-[10px] border-t border-line pt-[10px]">
        {index === 0 && <p className="font-medium-face text-[14px]/[18px] font-medium">Sample deadline: {due(c, true)}</p>}
        <p className={body}>This is a sample assignment. Submissions are not collected.</p>
      </div>
    </section>
    <Rows><Row href={to('grades', c)} title="View sample score" sub={c.title} icon={c.icons[5]} theme={c.theme} /></Rows>
  </>
}

function Account({ email, setEmail }: { email: string; setEmail: (email: string) => void }) {
  return <>
    <Heading title="Account" sub="Profile details for this demo." />
    <section className={`${panel} grid gap-[10px] p-4`}>
      <div className="flex items-center gap-3">
        <span className={`grid size-[49px] place-items-center rounded-xl ${red}`}><Icon name="830fc0e18a24a8e8" /></span>
        <div><h2 className="font-bold-face text-[18px]/[24px] font-bold">Student account</h2><p className="font-medium-face text-[13px]/[18px] font-medium text-muted">Palomar College</p></div>
      </div>
      <div className="grid gap-1 border-t border-line pt-[10px]">
        <label htmlFor="student-email" className="font-bold-face text-[11px]/[15px] font-bold text-muted">STUDENT EMAIL</label>
        <input id="student-email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your student email" autoComplete="off" aria-describedby="local-email" className="min-h-11 w-full rounded-lg font-semi text-[15px]/[20px] font-semibold placeholder:text-muted" />
        <p id="local-email" className={body}>Only shown during this session. Not saved or sent.</p>
      </div>
    </section>
    <section className={`${panel} grid gap-2 p-4`}>
      <h2 className="flex items-center gap-2 font-bold-face text-[15px]/[20px] font-bold"><Icon name="64ce1d001c5ffa7a" />Demo only</h2>
      <p className={body}>This profile is not signed in to Canvas or connected to Palomar College. Grades, dates, and messages are sample data.</p>
    </section>
    <section className={`${panel} p-4`}>
      <details>
        <summary className="cursor-pointer rounded font-semi text-[15px]/[20px] font-semibold leading-[44px]">Add to your home screen</summary>
        <ul className={`grid gap-2 ${body}`}>
          <li><strong>iPhone:</strong> Open the app link in Safari. Tap Share, then Add to Home Screen.</li>
          <li><strong>Android:</strong> Open the app link in Chrome. Tap Menu, then Install app or Add to Home screen.</li>
        </ul>
      </details>
    </section>
  </>
}

function Logo() {
  const [failed, setFailed] = useState(false)
  return failed ? <span className="font-bold-face text-sm font-bold text-white">Palomar College</span>
    : <img src={`${assets}/4d7c6e6c01bae30f.png`} alt="Palomar College" className="h-[59px] w-[106px] object-contain" onError={() => setFailed(true)} />
}

function route() {
  return window.location.hash.replace(/^#\/?/, '').split('/')
}

export default function App() {
  const [[page = '', id, index], setRoute] = useState(route)
  const [email, setEmail] = useState('')
  const main = useRef<HTMLElement>(null)
  const c = courses.find(item => item.id === id)
  useEffect(() => {
    const update = () => setRoute(route())
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    if (!window.location.hash) return
    window.scrollTo(0, 0)
    main.current?.querySelector<HTMLElement>('[data-page-heading]')?.focus({ preventScroll: true })
  }, [page, id, index])

  let content: ReactNode
  let active = page
  if (page === 'account') content = <Account email={email} setEmail={setEmail} />
  else if (page === 'calendar') content = <Calendar />
  else if (page === 'todo') content = <><Heading title="To Do" sub="Upcoming sample coursework." badge={`${courses.length} items`} /><SectionTitle>This month</SectionTitle><DueRows list={courses} /></>
  else if (page === 'notifications' || page === 'inbox') {
    const inbox = page === 'inbox'
    content = <>
      <Heading title={inbox ? 'Inbox' : 'Notifications'} sub={inbox ? 'Sample conversations. No messages are sent.' : 'Sample updates from your courses.'} />
      <SectionTitle aside={inbox ? `${courses.length} threads` : undefined}>{inbox ? 'All conversations' : 'Course updates'}</SectionTitle>
      <Rows>{courses.map(item => <Row key={item.id} href={to(inbox ? 'thread' : 'announcements', item)} title={inbox ? item.sender : item.announcement} sub={inbox ? `${item.announcement}  ·  Dec ${item.messageDay}` : item.title} icon={item.icons[inbox ? 6 : 4]} theme={item.theme} />)}</Rows>
    </>
  } else if (c && page === 'thread') {
    active = 'inbox'
    content = <><Back href={to('inbox')}>Inbox</Back><Heading title={c.sender} sub="Sample conversation. No messages are sent." /><article className={`${panel} grid gap-2 p-4`}><p className={minor}>Dec {c.messageDay} · {c.title}</p><SectionTitle>{c.announcement}</SectionTitle><p className={body}>{c.note}</p></article></>
  } else if (c) {
    active = 'dashboard'
    if (page === 'grades') content = <Grades c={c} />
    else if (page === 'assignment') content = <Assignment c={c} index={index === '1' ? 1 : 0} />
    else if (page === 'assignments' || page === 'modules' || page === 'announcements') {
      const section = navigation.find(item => item[0] === page)!
      content = <>
        <Back href={to('course', c)}>{c.title}</Back><Heading title={section[1]} sub={c.title} />
        {page === 'assignments' ? <Rows>{c.work.slice(0, 2).map(([name, kind, , possible], i) => <Row key={name} href={to('assignment', c, i)} title={name} sub={`${kind} · ${possible} pts`} icon={c.icons[3]} theme={c.theme} />)}</Rows>
          : page === 'modules' ? <Rows>{c.modules.map((name, i) => <div key={name} className="flex min-h-[60px] items-center gap-3 px-[13px] py-[10px]"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${c.theme}`}><Icon name={c.icons[2]} /></span><div><p className="font-semi text-[15px]/[20px] font-semibold">{name}</p><p className={minor}>Module {i + 1} · Sample</p></div></div>)}</Rows>
            : <article className={`${panel} grid gap-2 p-4`}><p className={minor}>Dec {c.messageDay} · Sample announcement</p><SectionTitle>{c.announcement}</SectionTitle><p className={body}>{c.note}</p></article>}
      </>
    } else content = <CourseHome c={c} />
  } else {
    active = 'dashboard'
    content = <Dashboard />
  }

  return <div className="flex min-h-dvh w-full flex-col bg-canvas text-ink">
    <header className="bg-[#76132b] pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex min-h-16 max-w-5xl items-center gap-[9px] px-5 pb-[5px] text-white">
        <Logo />
        <div className="ml-auto"><Badge style="bg-[#fbe8ed] text-[#76132b]">Unofficial demo</Badge></div>
        <a href={to('account')} aria-label="Account" aria-current={active === 'account' ? 'page' : undefined} className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#9c3450] hover:bg-[#aa4260]"><Icon name="bffe754db650bff2" /></a>
      </div>
    </header>
    <main ref={main} className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-3 px-5 pt-[15px] pb-5">{content}</main>
    <nav aria-label="Main navigation" className="sticky bottom-0 z-20 border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto grid max-w-5xl grid-cols-5 px-2 pt-1">
        {tabs.map(([key, label, off, on]) => {
          const selected = key === active
          return <a key={key} href={to(key)} aria-current={selected ? 'page' : undefined} className={`flex min-h-[49px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg text-center text-[10px]/[13px] sm:text-[12px]/[16px] ${selected ? 'font-bold-face font-bold text-[#8e1934]' : 'font-medium-face font-medium text-[#434a59]'}`}>
            <span className={`grid h-[26px] w-11 place-items-center rounded-full ${selected ? 'bg-[#f9edf0]' : ''}`}><Icon name={selected ? on : off} /></span>
            <span>{label}</span>
          </a>
        })}
      </div>
    </nav>
  </div>
}
