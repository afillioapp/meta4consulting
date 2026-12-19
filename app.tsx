import { hydrateRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import { Diagram } from "./art";
import pages from "./pages.json";
import data from "./content.json";
const { services, challenges, steps, principles } = data;
const cases = data.cases as [
  string,
  string,
  string,
  string,
  string,
  string[],
  string,
  boolean?, // false: no PDF in studies/ yet
][];
function Logo({ className = "" }: { className?: string }) {
  return (
    <a href="/" className={("logo " + className).trim()}>
      <svg viewBox="0 0 308 246" aria-hidden="true">
        <path fill="#AFED25" d="M0 42C0 18.8 18.8 0 42 0C54.5 0 66.3 5.5 74.3 15.1L154 112L233.7 15.1C241.7 5.5 253.5 0 266 0C289.2 0 308 18.8 308 42V204C308 227.2 289.2 246 266 246H42C18.8 246 0 227.2 0 204Z" />
      </svg>
      Metafour
    </a>
  );
}
function Book() {
  return (
    <a href={data.calendar || "/contact#booking"} className="cta">
      Book a Consultation <span>↗</span>
    </a>
  );
}
function Contact({ Title }) {
  const [book, B] = useState(false),
    [status, S] = useState("");
  const [ics, I] = useState("");

  useEffect(() => {
    function update() {
      B(globalThis.location?.hash === "#booking");
      S("");
    }
    update();
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  function submit(e) {
    e.preventDefault();
    const values = Array.from(new FormData(e.currentTarget).values()).map(
      String,
    );
    const time = book ? new Date(values.pop()) : null;
    if (time && !(+time > Date.now())) return S("Choose a future time.");
    I("");
    // No database on this host: the enquiry is sent from the visitor's own email app.
    const [name, email, company, message] = values;
    const lines = ["Name: " + name, "Email: " + email, "Company: " + company];
    if (time)
      lines.push(
        "Preferred consultation time: " +
          time.toLocaleString() +
          " (UTC " +
          time.toISOString() +
          ")",
      );
    try {
      location.href =
        "mailto:" +
        data.email +
        "?subject=" +
        encodeURIComponent(
          (book ? "Consultation request – " : "Website enquiry – ") + company,
        ) +
        "&body=" +
        encodeURIComponent([...lines, "", message].join("\n"));
      S(
        book
          ? "Your email app has opened with your request. Press Send to deliver it. Your time is pending confirmation."
          : "Your email app has opened with your enquiry. Press Send to deliver it.",
      );
      if (time) {
        const stamp = (d: Date) =>
          d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
        I(
          "data:text/calendar;charset=utf-8," +
            encodeURIComponent(
              [
                "BEGIN:VCALENDAR",
                "VERSION:2.0",
                "PRODID:-//Metafour//Consultation//EN",
                "BEGIN:VEVENT",
                "UID:" + crypto.randomUUID() + "@metafour",
                "DTSTAMP:" + stamp(new Date()),
                "DTSTART:" + stamp(time),
                "DURATION:PT30M",
                "SUMMARY:Metafour consultation (pending confirmation)",
                "STATUS:TENTATIVE",
                "END:VEVENT",
                "END:VCALENDAR",
                "",
              ].join("\r\n"),
            ),
        );
      }
    } catch {
      S("Unable to open your email app. Please email " + data.email + ".");
    }
  }
  return (
    <div className="dark" id="booking">
      <section className="split" id="contact">
        <div>
          <small>Contact</small>
          <Title>Let’s Talk</Title>
          <p>
            Tell us about your business priorities and the decisions you are
            facing.
          </p>
          <a className="contactEmail" href={"mailto:" + data.email}>
            {data.email}
          </a>
          <small>Office</small>
          <address className="contactOffice">{data.address}</address>
          {book ? <a href="#contact">Send a general enquiry ↗</a> : <Book />}
        </div>
        <form onSubmit={submit}>
          {["Full name", "Business email", "Company name"].map((x, i) => (
            <label key={x}>
              {x}
              <input
                name={x}
                type={i === 1 ? "email" : "text"}
                required
                maxLength={160}
                autoComplete={["name", "email", "organization"][i]}
                placeholder={
                  [
                    "Enter your full name",
                    "Enter your business email",
                    "Enter your company name",
                  ][i]
                }
              />
            </label>
          ))}
          <label>
            Message{book ? " (optional)" : ""}
            <textarea
              name="message"
              maxLength={3000}
              required={!book}
              placeholder="Tell us about your project"
            />
          </label>
          {book && (
            <label>
              Preferred consultation time · your local time
              <input required name="date" type="datetime-local" />
              Subject to confirmation by Metafour.
            </label>
          )}
          <button className="cta">
            {book ? "Request Consultation" : "Send Enquiry"} <span>↗</span>
          </button>
          <p role="status">{status}</p>
          {ics && book && status && (
            <a download="metafour.ics" href={ics}>
              Add tentative hold to calendar ↓
            </a>
          )}
        </form>
      </section>
    </div>
  );
}
function Footer() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="dark">
      <footer>
        <Logo />
        <address>
          <a
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(data.address)
            }
            target="_blank"
            rel="noopener noreferrer"
          >
            {data.address}
          </a>
          {data.email && <a href={"mailto:" + data.email}>{data.email}</a>}
        </address>
        {data.linkedin && <a href={data.linkedin}>LinkedIn</a>}
        <button onClick={() => dialog.current?.showModal()}>
          Privacy policy
        </button>
        © {new Date().getFullYear()} Metafour
      </footer>
      <dialog ref={dialog}>
        <h3>Privacy policy</h3>
        <p>
          The enquiry form opens your own email app; we receive your contact
          details, message and preferred time only when you send that email, and
          use them to respond to your enquiry and arrange consultations. Please
          leave out confidential business information. To request access,
          correction or deletion, email us.
        </p>
        <button onClick={() => dialog.current?.close()}>Close ×</button>
      </dialog>
    </div>
  );
}
function LogoRail() {
  const partners: { name: string; logo: string }[] = data.partners;
  const [sample, setSample] = useState(false);
  useEffect(
    () =>
      setSample(
        new URLSearchParams(location.search).get("preview") === "partners",
      ),
    [],
  );
  const names = sample
    ? [
        "Logoipsum",
        "Logoipsum",
        "Logoipsum",
        "Logoipsum",
        "Logoipsum",
        "Logoipsum",
      ]
    : ["ERP", "CRM", "Automation", "Inventory", "AI readiness", "Data quality"];
  const marks = [
    "M12 2 22 7 12 12 2 7Z M2 12l10 5 10-5M2 17l10 5 10-5",
    "M12 12a5 5 0 1 0-.01 0M3 21a9 7 0 0 1 18 0",
    "M2 12a10 10 0 0 1 18-6l1 2m0-6v6h-6M22 12a10 10 0 0 1-18 6l-1-2m0 6v-6h6",
    "M2 7l10-5 10 5v10l-10 5-10-5Z M2 7l10 5 10-5M12 12v10M7 5l10 5",
    "M12 2Q13 11 22 12Q13 13 12 22Q11 13 2 12Q11 11 12 2Z",
    "M3 18V6C3 1 21 1 21 6V18C21 23 3 23 3 18ZM3 6C3 11 21 11 21 6M3 12C3 17 21 17 21 12",
  ];
  return (
    <div className="logoRail">
      <div className="railInner">
        <div className="railLabel">
          {partners.length
            ? "Our partners"
            : sample
              ? "Sample partners"
              : "Our focus"}
        </div>
        <div className="railLogos">
          {partners.length
            ? partners.map(({ name, logo }) => (
                <span
                  className="approvedMark"
                  key={name}
                  aria-label={name}
                  role="img"
                  style={{
                    maskImage: 'url("' + logo + '")',
                    WebkitMaskImage: 'url("' + logo + '")',
                  }}
                />
              ))
            : names.map((name, i) => (
                <div key={i}>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    width="25"
                    height="25"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d={marks[i]} />
                  </svg>
                  {name}
                </div>
              ))}
        </div>
      </div>
      <div className="exploreNotch">
        <a href="#challenges">
          Scroll to Explore{" "}
          <svg
            aria-hidden="true"
            width="17"
            height="17"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
          >
            <path d="m4 4 6 6 6-6m-12 6 6 6 6-6" />
          </svg>
        </a>
      </div>
    </div>
  );
}
// Fixed seed keeps the texture identical across hydration and service changes.
function HeroDust() {
  let seed = 411;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return (
    <svg
      aria-hidden="true"
      className="heroDust"
      viewBox="0 0 640 420"
      preserveAspectRatio="none"
    >
      {[48, 34, 20].map((count, layer) => (
        <g key={layer}>
          {Array.from({ length: count }, (_, i) => {
            const angle = random() * Math.PI * 2;
            const distance =
              i % 5 === 0 ? 0.84 + random() * 0.16 : 0.46 + random() * 0.38;
            const x = 320 + Math.cos(angle) * distance * 309;
            const y = 210 + Math.sin(angle) * distance * 200;
            const radius = 0.55 + random() * 0.7 + layer * 0.16;
            return (
              <circle
                key={i}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={radius.toFixed(2)}
                fill={
                  i % 4 === 0 ? "#2e7a68" : i % 3 === 0 ? "#afed25" : "#012a23"
                }
                opacity={(
                  (0.19 + random() * 0.32) *
                  (i % 5 === 0 ? 0.55 : 1)
                ).toFixed(2)}
              />
            );
          })}
        </g>
      ))}
    </svg>
  );
}
function HeroViewer() {
  const [selected, select] = useState(0);
  return (
    <div
      className="heroViewer"
      role="group"
      aria-label="Explore our services"
    >
      <Viewer stage={selected} choose={select} hero />
    </div>
  );
}
function Viewer({ stage, choose, hero = false }) {
  const items = hero ? services : steps;
  const scene = stage + (hero ? 6 : 0);
  const host = useRef(null),
    viewer = useRef(null),
    latest = useRef(scene);
  useEffect(() => {
    let alive = true;
    import("./scenes").then(async ({ mount }) => {
      if (!alive) return;
      const view = await mount(host.current);
      if (!alive) return view.dispose();
      viewer.current = view;
      view.show(latest.current);
    });
    return () => {
      alive = false;
      viewer.current?.dispose();
    };
  }, []);
  useEffect(() => {
    latest.current = scene;
    viewer.current?.show(scene);
  }, [scene]);
  return (
    <>
      <div className={hero ? "heroScene" : "stepScene"}>
        {hero && <HeroDust />}
        <button
          className="world"
          ref={host}
          aria-label={hero ? "Show next service" : "Show next consulting step"}
          onClick={() => choose((stage + 1) % items.length)}
        />
      </div>
      <div className="caption" aria-live="polite">
        <b>
          0{stage + 1} / 0{items.length}
        </b>{" "}
        {items[stage][0]}
      </div>
      <div className="picker">
        {items.map(([name], i) => (
          <button
            key={i}
            aria-label={name}
            aria-pressed={stage === i}
            onClick={() => choose(i)}
          >
            0{i + 1}
          </button>
        ))}
      </div>
    </>
  );
}
function Navigation({ route }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [overHero, setOverHero] = useState(route === "/");
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const edge = document.querySelector(".heroShell .exploreNotch");
    if (!edge) return;
    function update() {
      const button = toggle.current?.getBoundingClientRect();
      if (button)
        setOverHero(
          edge.getBoundingClientRect().top > button.top + button.height / 2,
        );
    }
    update();
    const observer = new ResizeObserver(update);
    observer.observe(edge.parentElement);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [route]);
  return (
    <header className="siteHeader">
      <button
        className="menuToggle"
        ref={toggle}
        data-hero={overHero}
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="pages"
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
      >
        <svg width="32" height="26" viewBox="0 0 32 26" aria-hidden="true">
          <path
            d="M1 4H31M1 13H31M1 22H31"
            stroke="currentColor"
            strokeWidth="2.4"
          />
        </svg>
      </button>
      <dialog
        className="pageMenu"
        id="pages"
        ref={dialog}
        aria-label="Site navigation"
        onClose={() => setOpen(false)}
      >
        <button
          className="menuToggle"
          aria-label="Close menu"
          onClick={() => dialog.current?.close()}
        >
          <svg width="32" height="32" aria-hidden="true">
            <path
              d="M4 4L28 28M28 4L4 28"
              stroke="currentColor"
              strokeWidth="2.5"
            />
          </svg>
        </button>
        <nav aria-label="Pages">
          {Object.entries(pages)
            .filter(([href]) => !["/challenges", "/in-practice"].includes(href))
            .map(([href, label]) => (
              <a
                key={href}
                href={href}
                aria-current={route === href ? "page" : undefined}
                onClick={() => dialog.current?.close()}
              >
                {label}
              </a>
            ))}
        </nav>
      </dialog>
    </header>
  );
}
function Studies({ Title }) {
  const [selected, select] = useState(0);
  return (
    <section id="case-studies">
      <small>In Practice</small>
      <Title>Case Studies</Title>
      <p>
        Five client engagements in construction, real estate, professional
        services and manufacturing.
      </p>
      <div className="studyList">
        {cases.map(
          ([slug, name, sector, title, summary, scope, domain, pdf], i) => {
            const link =
              pdf === false ? "https://" + domain : "/studies/" + slug + ".pdf";
            const open = selected === i;
            return (
              <div key={slug} className="studyItem">
                <h3>
                  <button
                    aria-expanded={open}
                    aria-controls={"case-" + slug}
                    onClick={() => select(open ? -1 : i)}
                  >
                    <small>{sector}</small>
                    <span className="studyName">
                      <strong>{name}</strong>
                      {title}
                    </span>
                    <i aria-hidden="true">{open ? "−" : "+"}</i>
                  </button>
                </h3>
                <article id={"case-" + slug} hidden={!open} className="study">
                  <div>
                    <p>{summary}</p>
                    <b>Advisory scope</b>
                    <ul>
                      {scope.map((point) => (
                        <li key={point}>{point}</li>
                      ))}
                    </ul>
                    <div className="studyLinks">
                      {pdf !== false && (
                        <a href={link} target="_blank" rel="noopener">
                          View case study (PDF) ↗
                        </a>
                      )}
                      <a
                        href={"https://" + domain}
                        target="_blank"
                        rel="noopener"
                      >
                        {domain} ↗
                      </a>
                    </div>
                  </div>
                  <a
                    className="studyLogo"
                    href={link}
                    target="_blank"
                    rel="noopener"
                    aria-label={
                      pdf === false
                        ? "Visit " + name + " website"
                        : "Open " + name + " case study PDF"
                    }
                  >
                    <img
                      src={"/studies/" + slug + ".png"}
                      alt={name + " logo"}
                      loading="lazy"
                    />
                  </a>
                </article>
              </div>
            );
          },
        )}
      </div>
    </section>
  );
}
function Innovation() {
  const { label, title, summary, steps } = data.innovation;
  return (
    <div className="dark">
      <section id="innovation" className="split">
        <div>
          <small>{label}</small>
          <h2>{title}</h2>
          <p>{summary}</p>
        </div>
        <div>
          {steps.map(([name, text], i) => (
            <div key={name} className="row">
              <b>{String(i + 1).padStart(2, "0")}</b>
              <div>
                {name}
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
function Ecosystem() {
  return (
    <section id="ecosystem">
      <small>Technology</small>
      <h2>Technology Ecosystem</h2>
      <p>
        Platforms we work with across business systems, accounting, cloud, AI
        and collaboration.
      </p>
      <div className="ecosystem">
        {data.ecosystem.map(([name, path]) => (
          <div key={name}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d={path} />
            </svg>
            {name}
          </div>
        ))}
      </div>
    </section>
  );
}
function App({ route = "/" }) {
  const show = (path: string) => route === "/" || route === path;
  const Title = route === "/" ? "h2" : "h1";

  const pinned = useRef<number | null>(null);
  function choose(i: number) {
    pinned.current = window.scrollY;
    T(i);
  }

  const [challenge, C] = useState(0),
    [stage, T] = useState(0);
  useEffect(() => {
    const stages = [...document.querySelectorAll(".stage")];
    function scroll() {
      let current = 0;
      stages.forEach((el, i) => {
        if (
          el.getBoundingClientRect().top <
          (innerWidth <= 880
            ? Math.max(innerHeight * 0.66, 390)
            : innerHeight * 0.55)
        )
          current = i;
      });
      if (
        pinned.current === null ||
        Math.abs(window.scrollY - pinned.current) > 90
      ) {
        pinned.current = null;
        T(current);
      }
    }
    scroll();
    window.addEventListener("scroll", scroll);
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) e.target.classList.add("seen");
      }),
    );
    document
      .querySelectorAll("h2,.service")
      .forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scroll);
    };
  }, []);
  return (
    <>
      <Navigation route={route} />
      <main className={route === "/" ? "home" : "dedicated"}>
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          style={{ position: "absolute" }}
        >
          <filter id="editorial" colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="table" tableValues="0.0039 0.9765" />
              <feFuncG type="table" tableValues="0.1647 0.9373" />
              <feFuncB type="table" tableValues="0.1373 0.8588" />
            </feComponentTransfer>
          </filter>
        </svg>
        {show("/") && (
          <div className="heroShell">
            <section id="top">
              <div>
                <Logo className="heroLogo" />
                <small>Technology Advisory</small>
                <h1>
                  Better tech <br />
                  <em>decisions.</em>
                </h1>
                <p>
                  We help growing businesses improve operations and choose the
                  right systems.
                </p>
              </div>
              <HeroViewer />
            </section>
            <LogoRail />
          </div>
        )}
        {show("/challenges") && (
          <section id="challenges" className="split">
            <div>
              <small>Challenges</small>
              <Title>Sound familiar?</Title>
              <Diagram mode={challenge} />
            </div>
            <div>
              {challenges.map(([name, desc], i) => (
                <button
                  key={name}
                  className="row"
                  aria-pressed={i === challenge}
                  onMouseEnter={() => C(i)}
                  onClick={() => C(i)}
                  onFocus={() => C(i)}
                >
                  <b>0{i + 1}</b>
                  <div>
                    {name}
                    <p>{desc}</p>
                  </div>
                  <span>↗</span>
                </button>
              ))}
            </div>
          </section>
        )}
        {show("/services") && (
          <section id="services">
            <small>Services</small>
            <Title>Our Services</Title>
            <p>
              Three areas of expertise supporting better business and technology
              decisions.
            </p>
            <div className="serviceGrid">
              {services.map(([name, desc, ...items], i) => (
                <article className="service" key={name}>
                  {i === 0 && (
                    <img
                      loading="lazy"
                      src="/factory"
                      alt="Technician working on an automated production line"
                    />
                  )}
                  <h3>{name}</h3>
                  <p>{desc}</p>
                  <b className="serviceNumber" aria-hidden="true">
                    0{i + 1}
                  </b>
                  <ul aria-label="What you receive">
                    {items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <a className="studyIndex" href="/in-practice">
              Explore client case studies ↗
            </a>
          </section>
        )}
        {show("/how-we-work") && (
          <div className="method">
            <section id="approach" className="split">
              <div className="sticky">
                <small>Process</small>
                <Title>How We Work</Title>
                <p>
                  A structured approach to understanding your business and
                  planning your next investment.
                </p>
                <div className="viewerCard">
                  <Viewer stage={stage} choose={choose} />
                </div>
                <Book />
              </div>
              <div>
                {steps.map(([name, desc], i) => (
                  <button
                    key={name}
                    className="stage row"
                    aria-pressed={i === stage}
                    onClick={() => choose(i)}
                  >
                    <b>//0{i + 1}</b>
                    <div>
                      {name}
                      <p>{desc}</p>
                    </div>
                  </button>
                ))}
                <h3>Your Roadmap</h3>
                <p>
                  A practical plan outlining what to implement, when to
                  implement it and what to expect in return.
                </p>
              </div>
            </section>
          </div>
        )}
        {show("/in-practice") && (
          <>
            <Studies Title={Title} />
            <Innovation />
            <Ecosystem />
          </>
        )}
        {show("/about") && (
          <section id="about" className="split">
            <div>
              <small>About Us</small>
              <Title>Who We Are</Title>
              <p>
                Metafour is an Ontario-based digital advisory firm helping small
                and medium-sized businesses make informed technology decisions.
              </p>
              <p>
                We work directly with business owners and their teams to
                understand operational challenges and develop practical
                solutions.
              </p>
            </div>
            <div>
              {principles.map(([x, y], i) => (
                <div key={x} className="row">
                  <div>
                    <div className="principleTitle">
                      <PrincipleIcon index={i} />
                      {x}
                    </div>
                    <p>{y}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="pixelPhoto">
              <img
                loading="lazy"
                className="panorama city"
                src="/toronto"
                alt="Toronto skyline and Lake Ontario at sunset"
              />
            </div>
            {data.team.map((t: any) => (
              <article key={t.name}>
                <img width="160" src={t.photo} alt={t.name} />
                <h3>{t.name}</h3>
                {t.position}
                <p>
                  {t.qualifications} · {t.expertise}
                </p>
                <a href={t.linkedin}>LinkedIn ↗</a>
              </article>
            ))}
          </section>
        )}
        {show("/contact") && <Contact Title={Title} />}
      </main>
      <Footer />
    </>
  );
}
export default App;
if (typeof document !== "undefined")
  hydrateRoot(
    document.getElementById("root")!,
    <App route={location.pathname.replace(/\/$/, "") || "/"} />,
  );

function PrincipleIcon({ index }: { index: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {
        [
          <g key="briefcase">
            <path d="M8 7V5a1.5 1.5 0 0 1 1.5-1.5h5A1.5 1.5 0 0 1 16 5v2" />
            <rect x="2" y="7" width="20" height="14" rx="2" />
            <path d="M2 12Q12 16 22 12" />
            <rect
              x="10"
              y="12"
              width="4"
              height="4"
              rx="1"
              fill="var(--cyan)"
            />
          </g>,
          <g key="scales">
            <path d="M12 3V21M7 21H17M3 6H21M2 14L5.5 6 9 14M15 14L18.5 6 22 14" />
            <path
              fill="var(--cyan)"
              d="M2 14H9a3.5 3.5 0 0 1-7 0M15 14H22a3.5 3.5 0 0 1-7 0"
            />
          </g>,
          <g key="target">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" fill="var(--cyan)" />
            <path d="m9.4 12 1.8 1.8 3.6-4" />
          </g>,
        ][index]
      }
    </svg>
  );
}
