"""Page content for gen.py. Truth rules: no client names, no stats, no prices, no durations,
no certifications. Anything illustrative carries a visible "Example" label."""


def flow(label, steps):
    kinds = ['Arrives', 'AI reads', 'AI acts', 'Done']
    lis = '\n'.join('                  <li class="flow__step"><span class="flow__kind">%s</span>%s</li>' % (k, s) for k, s in zip(kinds, steps))
    return '''              <div class="flow" data-flow>
                <div class="flow__head">
                  <p class="flow__label">Example workflow: %s</p>
                  <button class="flow__replay" type="button" data-flow-replay>Replay</button>
                </div>
                <ol class="flow__steps">
%s
                </ol>
              </div>''' % (label, lis)


def panel(key, title, uses, label, steps):
    lis = '\n'.join('                <li><strong>%s</strong> %s</li>' % u for u in uses)
    return '''            <div class="industry" data-panel="%s">
              <h3 class="industry__title">%s</h3>
              <ul class="industry__uses">
%s
              </ul>
%s
            </div>''' % (key, title, lis, flow(label, steps))


WORKFLOWS = [
    ('lead', 'Lead management',
     [('Every inquiry captured.', 'Web forms, emails and calls land in one place.'), ('Qualified against your criteria.', 'So your team spends time on the ones that fit.'), ('Followed up without delay.', 'A personal reply goes out while the interest is fresh.')],
     'a new inquiry', ['A web form comes in from a company you have not met.', 'Looks up the company and checks the request against your criteria.', 'Creates the CRM record and drafts a personal reply.', 'Sales gets a short summary and the next step.']),
    ('support', 'Customer support',
     [('Tickets sorted by topic and urgency.', 'Nothing urgent sits in a general queue.'), ('Common questions answered from your help content.', 'With the source attached.'), ('Hard cases escalated with context.', 'The agent starts with the history, not a blank page.')],
     'a billing question', ['A customer writes: "I was charged twice this month."', 'Recognizes a billing issue and marks it urgent.', 'Pulls the account history and drafts a reply for an agent.', 'The agent approves it, and the ticket is tagged and closed.']),
    ('invoice', 'Invoice processing',
     [('Invoices read from email and PDF.', 'No retyping.'), ('Matched to purchase orders.', 'Line by line.'), ('Exceptions flagged for a person.', 'With the difference pointed out.')],
     'a supplier invoice', ['A supplier emails an invoice as a PDF.', 'Extracts the vendor, amounts and line items.', 'Matches it to the purchase order and flags a quantity mismatch.', 'Clean invoices post to accounting. The exception waits for approval.']),
    ('onboarding', 'Employee onboarding',
     [('Paperwork sent and tracked.', 'Reminders go out until it is complete.'), ('Accounts and equipment requested.', 'From the role, not from memory.'), ('First week organized.', 'The new hire and the manager both know the plan.')],
     'a new hire', ['HR marks a candidate as hired.', 'Checks the role and start date against your onboarding checklist.', 'Sends the forms, requests accounts and books orientation.', 'The manager gets a list of what is still open.']),
    ('reporting', 'Weekly reporting',
     [('Numbers pulled from your systems.', 'No exporting and pasting.'), ('A plain-language summary.', 'What changed, and what needs attention.'), ('Delivered on schedule.', 'In the inbox or channel your team already reads.')],
     'the Monday report', ['Monday morning, before the team is in.', 'Pulls last week\'s figures from sales, support and finance.', 'Writes a one-page summary and notes what changed.', 'The team reads it before the weekly meeting.']),
]
WF_TABS = '\n'.join('            <button class="industries__tab" type="button" data-tab="%s">%s</button>' % (w[0], w[1]) for w in WORKFLOWS)
WF_PANELS = '\n\n'.join(panel(*w) for w in WORKFLOWS)

SOLUTIONS = '''
    <section class="section section--light" id="automation" aria-labelledby="automation-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="automation-title">Workflow automation</h2>
          <p>The repetitive steps between your tools run on their own. People stop retyping, chasing and copy-pasting, and step in where judgment is needed.</p>
          <a class="text-link" href="index.html#roi">Estimate what that is worth</a>
        </div>
        <div>
          <div class="panel">
            <h3 class="panel__title">What it covers</h3>
            <ul class="ticks">
              <li>Data entry between systems <span>Orders, leads and records move from an inbox or form into your CRM, ERP or accounting tool.</span></li>
              <li>Routing and follow-ups <span>Requests reach the right person, and nothing waits on someone remembering.</span></li>
              <li>Document and data processing <span>Invoices, forms and PDFs are read, checked and entered. Exceptions go to a person.</span></li>
              <li>Reports and summaries <span>Written from your data and delivered on schedule.</span></li>
            </ul>
          </div>
          <div class="panel">
            <h3 class="panel__title">A good fit when</h3>
            <ul class="ticks">
              <li>The same steps happen many times a week</li>
              <li>The rules can be written down</li>
              <li>Delays or mistakes cost you money or customers</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--light section--tight industries" aria-labelledby="workflows-title">
      <div class="container">
        <div class="section__head">
          <h2 class="section__title" id="workflows-title">See how a workflow runs.</h2>
          <p class="section__lead">Five common examples. Each one is illustrative. Yours will follow your own steps and tools.</p>
        </div>
        <div class="industries__layout" data-tabs>
          <div class="industries__tabs" data-tablist aria-label="Example workflow">
''' + WF_TABS + '''
          </div>
          <div class="industries__panels">

''' + WF_PANELS + '''

          </div>
        </div>
      </div>
    </section>

    <section class="section section--white" id="custom-ai" aria-labelledby="custom-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="custom-title">Custom AI assistants and tools</h2>
          <p>Assistants that answer from your own documents, products and policies, for your customers or your team. They are built around your real questions, and they hand off to a person when they are not sure.</p>
          <a class="text-link" href="index.html#industries">See examples by industry</a>
        </div>
        <div>
          <div class="panel">
            <h3 class="panel__title">What we build</h3>
            <ul class="ticks">
              <li>Customer-facing assistants <span>Answer questions on your site, by text or by email, from sources you approve.</span></li>
              <li>Internal knowledge search <span>Staff ask in plain language and get the answer with its source.</span></li>
              <li>Drafting tools <span>Proposals, replies and summaries drafted from your templates for a person to review.</span></li>
              <li>Sorting and extraction <span>Messages and documents tagged, routed and turned into structured data.</span></li>
            </ul>
          </div>
          <div class="panel">
            <h3 class="panel__title">How we keep it dependable</h3>
            <ul class="ticks">
              <li>Grounded in your content, not general knowledge</li>
              <li>Tested against your real questions before launch</li>
              <li>Clear rules for when a person takes over</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--light" id="consulting" aria-labelledby="consulting-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="consulting-title">AI strategy and readiness</h2>
          <p>Not sure where to start, or whether to start at all? We look at how your business runs, find where AI would pay off, and tell you plainly where it would not.</p>
          <a class="text-link" href="ai-readiness-assessment.html">Take the self-assessment first</a>
        </div>
        <div>
          <div class="panel">
            <h3 class="panel__title">What you get</h3>
            <ul class="ticks">
              <li>A map of your key workflows and where the time goes</li>
              <li>A ranked list of opportunities, with the effort and return of each</li>
              <li>Tool recommendations that fit what you already use</li>
              <li>A plan your team can act on</li>
            </ul>
          </div>
          <div class="panel">
            <h3 class="panel__title">Training for your team</h3>
            <p>Practical sessions on using AI tools well and safely in everyday work.</p>
          </div>
        </div>
      </div>
      <div class="container">
        <p class="note"><strong>Pricing.</strong> It depends on the workflow and the systems involved, so we scope each project with you before quoting. <a class="text-link" href="{{BOOK}}" target="_blank" rel="noopener">Book a call</a> to start.</p>
      </div>
    </section>
'''

ABOUT = '''
    <section class="section section--light" aria-labelledby="why-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="why-title">Why VoltMind</h2>
          <p>The name joins two ideas: voltage, for energy and action, and mind, for intelligence and judgment.</p>
          <p>That is the kind of AI we build. It gets real work done, and it knows when to hand a decision to a person.</p>
          <p>Most companies do not need more software. They need the work between the software to stop being manual. That is where we spend our time.</p>
        </div>
        <div>
          <div class="panel">
            <h3 class="panel__title">What we do</h3>
            <ul class="ticks">
              <li><a class="text-link" href="solutions.html#automation">Workflow automation</a> <span>The repetitive steps between your tools, handled.</span></li>
              <li><a class="text-link" href="solutions.html#custom-ai">Custom AI assistants</a> <span>Built on your documents, products and policies.</span></li>
              <li><a class="text-link" href="solutions.html#consulting">AI strategy and readiness</a> <span>A clear view of where AI fits and where it does not.</span></li>
            </ul>
          </div>
          <div class="panel">
            <h3 class="panel__title">Who we work with</h3>
            <p>Companies of any size, in any industry. If work moves by hand between people and systems, there is usually something we can take off your plate.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section section--dark" aria-labelledby="believe-title">
      <div class="container">
        <div class="section__head">
          <h2 class="section__title section__title--on-dark" id="believe-title">What we believe.</h2>
        </div>
        <ul class="principles">
          <li><h3>Results over hype</h3><p>We measure success by time saved and errors removed, not by how advanced the technology sounds.</p></li>
          <li><h3>Plain dealing</h3><p>We tell you what AI can do, what it cannot, and when the honest answer is not to use it.</p></li>
          <li><h3>People stay in charge</h3><p>You decide what AI handles on its own and what a person approves first.</p></li>
          <li><h3>No black boxes</h3><p>We build things your team can understand and run.</p></li>
          <li><h3>Start small, then expand</h3><p>One workflow first. We grow it only after it proves itself.</p></li>
          <li><h3>Careful with your data</h3><p>We design around your privacy and security requirements from the first conversation.</p></li>
        </ul>
      </div>
    </section>

    <section class="section section--light" aria-labelledby="how-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="how-title">How we work</h2>
          <p>Four steps, in order. You see something working early, and we expand only when it earns it.</p>
          <a class="text-link" href="index.html#process">See the process in detail</a>
        </div>
        <ol class="numbered">
          <li><h3>Discover</h3><p>We sit with the people doing the work and find where the time goes.</p></li>
          <li><h3>Build</h3><p>We build the first system around one real workflow, using your real data.</p></li>
          <li><h3>Integrate</h3><p>We connect it to the tools you already use and train your team.</p></li>
          <li><h3>Measure</h3><p>We track what it handles and what it saves, then improve it or move on.</p></li>
        </ol>
      </div>
    </section>

    <!--
    ===== TEAM SLOT (hidden until Tony supplies real, approved bios) =====
    Rules: real people, real roles, facts each person has approved. No invented employers, degrees or years.

    <section class="section section--white" aria-labelledby="team-title">
      <div class="container">
        <div class="section__head"><h2 class="section__title" id="team-title">Who you will work with.</h2></div>
        <div class="cards">
          <article class="card"><h3 class="card__title">[Name]</h3><p>[Role]. [Two true sentences about what they do for clients.]</p></article>
        </div>
      </div>
    </section>
    -->
'''


def example(title, situation, build, measure):
    return '''          <article class="card">
            <span class="tag">Example project</span>
            <h3 class="card__title">%s</h3>
            <p>%s</p>
            <h4 class="card__sub">What we would build</h4>
            <ul class="ticks">
%s
            </ul>
            <h4 class="card__sub">How we would measure it</h4>
            <ul class="ticks">
%s
            </ul>
          </article>''' % (title, situation, '\n'.join('              <li>%s</li>' % b for b in build), '\n'.join('              <li>%s</li>' % m for m in measure))


CASES = '''
    <section class="section section--light" aria-labelledby="examples-title">
      <div class="container">
        <div class="section__head">
          <h2 class="section__title" id="examples-title">Three example projects.</h2>
          <p class="section__lead">These are illustrations of typical work, not client results. They show what we would build and which numbers we would track, before and after.</p>
        </div>
        <div class="cards">
''' + example('Invoice intake for a distributor', 'Two people spend most mornings retyping supplier invoices into the accounting system and chasing mismatches.',
              ['Invoices read straight from the shared inbox', 'Each one matched to its purchase order', 'Mismatches sent to a person with the difference pointed out'],
              ['Hours spent on entry each week', 'Share of invoices that post without a touch', 'Days from receipt to posting']) + '\n' + \
    example('After-hours inquiries for a clinic', 'Calls and web messages that arrive after closing wait until morning, and some people book elsewhere.',
            ['Messages answered right away from approved information', 'Appointment requests collected and offered open slots', 'Anything clinical routed to staff'],
            ['Share of inquiries answered within minutes', 'Bookings made outside office hours', 'Staff time spent on routine questions']) + '\n' + \
    example('Quote follow-up for a manufacturer', 'Quotes go out and then go quiet, because nobody has time to follow up on every one.',
            ['Open quotes tracked automatically', 'Follow-ups drafted in the rep\'s voice at set intervals', 'Replies sorted and passed to the right rep'],
            ['Share of quotes that get a follow-up', 'Time from a customer reply to a rep response', 'Quote-to-order rate']) + '''
        </div>
      </div>
    </section>

    <section class="section section--white" aria-labelledby="standard-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="standard-title">What a published case study will include.</h2>
          <p>We would rather show you nothing than show you numbers we cannot stand behind.</p>
        </div>
        <ol class="numbered">
          <li><h3>Who it was for</h3><p>The client's name, or a description they have agreed to, used with permission.</p></li>
          <li><h3>What changed</h3><p>A measured before and after, with the period it covers.</p></li>
          <li><h3>What we built</h3><p>A plain description of the system and the tools it connects.</p></li>
        </ol>
      </div>
    </section>

    <!--
    ===== PROOF / CASE STUDIES SLOT (hidden until Tony supplies real, approved data) =====
    Rules: real client name (or "Anonymized: <industry>, <size>") with written permission,
    a measured before/after metric with its time period, and one sentence on what was built.
    Do not publish with placeholder or estimated numbers. When real studies exist, also change
    the page title, H1 and lead above.

    <section class="section section--light" id="results" aria-labelledby="proof-title">
      <div class="container">
        <div class="section__head"><h2 class="section__title" id="proof-title">Results from real work.</h2></div>
        <div class="cards">
          <article class="card">
            <h3 class="card__title">[METRIC, e.g. "14 hours a week"]</h3>
            <p>[What changed, in one sentence]</p>
            <p>[Client or anonymized descriptor], [period measured]</p>
          </article>
        </div>
      </div>
    </section>
    -->
'''

TOOLS = '''
    <section class="section section--light" aria-labelledby="tools-title">
      <div class="container">
        <h2 class="sr-only" id="tools-title">Tools</h2>
        <div class="cards">
          <article class="card">
            <h3 class="card__title">AI readiness self-assessment</h3>
            <p>Answer a short set of questions and see where your company stands, with suggested next steps.</p>
            <a class="btn btn--primary" href="ai-readiness-assessment.html">Take the self-assessment</a>
          </article>
          <article class="card">
            <h3 class="card__title">Savings estimator</h3>
            <p>Add each repetitive task, the cost of mistakes and what a project would cost. See a cautious-to-hopeful range and when it pays back. Every line of the math is on screen.</p>
            <a class="btn btn--primary" href="savings-estimator.html">Open the estimator</a>
          </article>
          <article class="card">
            <h3 class="card__title">Practical guides</h3>
            <p>Short, plain guides on choosing a first project, estimating the return and questioning any AI vendor.</p>
            <a class="btn btn--primary" href="resources.html">Read the guides</a>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--white" aria-labelledby="ask-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="ask-title">Want a second opinion? Ask an AI about us.</h2>
          <p>Each link opens with a question about VoltMind already written. Edit it however you like.</p>
        </div>
        <ul class="askai__links">
          <li><a class="chip" href="https://chatgpt.com/?q={{ASK}}" target="_blank" rel="noopener">Ask ChatGPT</a></li>
          <li><a class="chip" href="https://claude.ai/new?q={{ASK}}" target="_blank" rel="noopener">Ask Claude</a></li>
          <li><a class="chip" href="https://www.perplexity.ai/search?q={{ASK}}" target="_blank" rel="noopener">Ask Perplexity</a></li>
        </ul>
      </div>
    </section>
'''

RESOURCES = '''
    <section class="section section--light" aria-labelledby="guides-title">
      <div class="container guides">
        <nav class="guides__nav" aria-label="Guides on this page">
          <h2 class="sr-only" id="guides-title">Guides</h2>
          <a href="#worth-automating">Five signs a workflow is worth automating</a>
          <a href="#estimate-return">How to estimate the return first</a>
          <a href="#vendor-questions">Seven questions to ask any AI vendor</a>
          <a href="#get-ready">What to get ready before a first project</a>
        </nav>
        <div>
          <article class="guide" id="worth-automating">
            <h3 class="guide__title">Five signs a workflow is worth automating</h3>
            <p>Not everything should be automated. These are the signs that a piece of work is a good first candidate.</p>
            <ol>
              <li><strong>It happens many times a week.</strong> Volume is what turns a small saving into a real one.</li>
              <li><strong>It follows rules you can write down.</strong> If a new hire could learn it from a checklist, a system can learn it too.</li>
              <li><strong>It moves information between systems by hand.</strong> Copying from an email into a spreadsheet into a CRM is the classic case.</li>
              <li><strong>Mistakes are expensive or embarrassing.</strong> A wrong invoice or a missed follow-up costs more than the minutes it took.</li>
              <li><strong>The people who do it say it is the worst part of their job.</strong> They are usually right, and they know exactly where it breaks.</li>
            </ol>
          </article>

          <article class="guide" id="estimate-return">
            <h3 class="guide__title">How to estimate the return before you spend anything</h3>
            <p>You do not need a consultant for a first estimate. You need four numbers and some restraint.</p>
            <ol>
              <li><strong>Count the people and the hours.</strong> Who does this work, and how many hours a week does each of them spend on it?</li>
              <li><strong>Price the hour honestly.</strong> Use the full cost of that time, including benefits and overhead, not just the wage.</li>
              <li><strong>Pick a share you would bet on.</strong> Assume AI takes over part of the work, not all of it. Choose a figure you would defend, not the best case.</li>
              <li><strong>Add what errors and delays cost.</strong> Rework, late payments and lost customers often outweigh the labor.</li>
              <li><strong>Compare it with the cost to build and run.</strong> Include the monthly running cost, and the time your own team will spend on it.</li>
            </ol>
            <a class="text-link" href="index.html#roi">Run the numbers in the savings calculator</a>
          </article>

          <article class="guide" id="vendor-questions">
            <h3 class="guide__title">Seven questions to ask any AI vendor, including us</h3>
            <p>Good answers are specific. Vague ones are a warning.</p>
            <ol>
              <li><strong>What happens when the AI is wrong?</strong> Every system makes mistakes. Ask how they are caught and who fixes them.</li>
              <li><strong>Who reviews its work, and when?</strong> Find out which decisions it makes alone and which wait for a person.</li>
              <li><strong>Where does our data go?</strong> Ask which services see it, where it is stored and who can read it.</li>
              <li><strong>What will it cost to run each month?</strong> The build is one price. Usage, hosting and upkeep are another.</li>
              <li><strong>Can our team change it without you?</strong> You should not need the vendor for every small adjustment.</li>
              <li><strong>How will we know it worked?</strong> Agree on the numbers before the project starts, and measure them first.</li>
              <li><strong>What would make you tell us not to do this?</strong> A vendor who cannot answer has not thought about your situation.</li>
            </ol>
          </article>

          <article class="guide" id="get-ready">
            <h3 class="guide__title">What to get ready before a first AI project</h3>
            <p>A little preparation makes the first conversation far more useful, whoever you have it with.</p>
            <ol>
              <li><strong>One workflow.</strong> Pick a single process with a clear start and finish.</li>
              <li><strong>An owner.</strong> Name the person who knows the work and can make decisions about it.</li>
              <li><strong>Real examples.</strong> Gather a couple of dozen actual cases, including the awkward ones.</li>
              <li><strong>Today's numbers.</strong> Note how long it takes and how often it goes wrong now, so you can compare later.</li>
              <li><strong>The systems involved.</strong> List every tool the work touches, and who has access to each.</li>
            </ol>
            <a class="text-link" href="ai-readiness-assessment.html">Check your readiness with the self-assessment</a>
          </article>
        </div>
      </div>
    </section>

    <section class="section section--white" aria-labelledby="signup-title">
      <div class="container signup">
        <div>
          <h2 class="section__title" id="signup-title">Get new guides by email.</h2>
          <p class="section__lead">Practical notes on putting AI to work, sent when we have something useful to say.</p>
        </div>
        <form class="form" id="resourcesNewsletterForm" data-newsletter novalidate>
          <div class="form__hp" aria-hidden="true">
            <label for="newsletter-website">Leave this field blank</label>
            <input type="text" id="newsletter-website" name="website" tabindex="-1" autocomplete="off">
          </div>
          <div class="form__group">
            <label class="form__label" for="newsletter-name">Name <span class="form__optional">(optional)</span></label>
            <input class="form__input" type="text" id="newsletter-name" name="name" autocomplete="name">
          </div>
          <div class="form__group">
            <label class="form__label" for="newsletter-email">Email</label>
            <input class="form__input" type="email" id="newsletter-email" name="email" autocomplete="email" required>
          </div>
          <div class="form__check">
            <input type="checkbox" id="newsletter-privacy" name="privacy" required>
            <label for="newsletter-privacy">I agree to receive emails from VoltMind AI. I can unsubscribe at any time. See our <a class="text-link" href="privacy.html">privacy policy</a>.</label>
          </div>
          <button class="btn btn--primary btn--block" type="submit">Subscribe</button>
          <p class="form__status" role="status" aria-live="polite"></p>
        </form>
      </div>
    </section>
'''

CONTACT = '''
    <section class="section section--light" aria-label="Contact options">
      <div class="container contact">
        <form class="form" id="contactForm" novalidate>
          <h2 class="form__title">Send a message</h2>
          <div class="form__hp" aria-hidden="true">
            <label for="contact-website">Leave this field blank</label>
            <input type="text" id="contact-website" name="website" tabindex="-1" autocomplete="off">
          </div>
          <div class="form__row">
            <div class="form__group">
              <label class="form__label" for="contact-firstname">First name</label>
              <input class="form__input" type="text" id="contact-firstname" name="firstname" autocomplete="given-name" required>
            </div>
            <div class="form__group">
              <label class="form__label" for="contact-lastname">Last name</label>
              <input class="form__input" type="text" id="contact-lastname" name="lastname" autocomplete="family-name" required>
            </div>
          </div>
          <div class="form__row">
            <div class="form__group">
              <label class="form__label" for="contact-email">Work email</label>
              <input class="form__input" type="email" id="contact-email" name="email" autocomplete="email" required>
            </div>
            <div class="form__group">
              <label class="form__label" for="contact-phone">Phone <span class="form__optional">(optional)</span></label>
              <input class="form__input" type="tel" id="contact-phone" name="phone" autocomplete="tel">
            </div>
          </div>
          <div class="form__row">
            <div class="form__group">
              <label class="form__label" for="contact-company">Company</label>
              <input class="form__input" type="text" id="contact-company" name="company" autocomplete="organization" required>
            </div>
            <div class="form__group">
              <label class="form__label" for="contact-industry">Industry <span class="form__optional">(optional)</span></label>
              <select class="form__input form__select" id="contact-industry" name="industry">
                <option value="">Select your industry</option>
                <option value="retail">Retail and e-commerce</option>
                <option value="healthcare">Healthcare</option>
                <option value="manufacturing">Manufacturing and distribution</option>
                <option value="professional">Professional services</option>
                <option value="home-services">Home and field services</option>
                <option value="real-estate">Real estate and property</option>
                <option value="financial">Financial services</option>
                <option value="technology">Technology</option>
                <option value="education">Education</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>
          <div class="form__row">
            <div class="form__group">
              <label class="form__label" for="contact-interest">I am interested in</label>
              <select class="form__input form__select" id="contact-interest" name="interest" required>
                <option value="">Select one</option>
                <option value="automation">Workflow automation</option>
                <option value="custom-ai">Custom AI assistant or tool</option>
                <option value="documents">Document and data processing</option>
                <option value="consulting">AI strategy and readiness</option>
                <option value="not-sure">Not sure yet</option>
              </select>
            </div>
            <div class="form__group">
              <label class="form__label" for="contact-budget">Budget <span class="form__optional">(optional)</span></label>
              <select class="form__input form__select" id="contact-budget" name="budget">
                <option value="">Select a range</option>
                <option value="under-10k">Under $10,000</option>
                <option value="10-25k">$10,000 to $25,000</option>
                <option value="25-50k">$25,000 to $50,000</option>
                <option value="50-100k">$50,000 to $100,000</option>
                <option value="100k-plus">More than $100,000</option>
                <option value="not-sure">Not sure</option>
              </select>
            </div>
          </div>
          <div class="form__group">
            <label class="form__label" for="contact-message">What would you like off your plate?</label>
            <textarea class="form__input" id="contact-message" name="message" rows="5" required></textarea>
          </div>
          <div class="form__check">
            <input type="checkbox" id="contact-privacy" name="privacy" required>
            <label for="contact-privacy">I agree to VoltMind AI's <a class="text-link" href="privacy.html">privacy policy</a> and consent to being contacted about this inquiry.</label>
          </div>
          <button class="btn btn--primary" type="submit">Send message</button>
          <p class="form__status" id="contactStatus" role="status" aria-live="polite"></p>
        </form>

        <aside class="aside" aria-label="Other ways to reach us">
          <div class="aside__card aside__card--dark" id="booking-calendar">
            <h2 class="aside__title">Book a call</h2>
            <p>Pick a time that suits you. The call is free and there is no obligation.</p>
            <a class="btn btn--primary" href="{{BOOK}}" target="_blank" rel="noopener">Open the booking calendar</a>
          </div>
          <div class="aside__card">
            <h2 class="aside__title">Call or email</h2>
            <ul class="aside__list">
              <li><a href="tel:+16155497229">(615) 549-7229</a></li>
              <li><a href="mailto:info@voltmindai.co">info@voltmindai.co</a></li>
            </ul>
          </div>
          <div class="aside__card">
            <h2 class="aside__title">Hours</h2>
            <dl class="aside__hours">
              <dt>Sunday to Thursday</dt><dd>8 am to 6 pm Central</dd>
              <dt>Friday</dt><dd>8 am to 5 pm Central</dd>
              <dt>Saturday</dt><dd>Closed</dd>
            </dl>
          </div>
        </aside>
      </div>
    </section>

    <section class="section section--white" aria-labelledby="next-title">
      <div class="container split">
        <div class="split__body">
          <h2 class="section__title" id="next-title">What happens next.</h2>
          <ol class="numbered" style="margin-top: 32px">
            <li><h3>We read your message</h3><p>The more you tell us about the work, the more useful our reply will be.</p></li>
            <li><h3>We reply during business hours</h3><p>By email, or by phone if you left a number.</p></li>
            <li><h3>We scope it together</h3><p>If it looks like a fit, we set up a call to go through the workflow.</p></li>
          </ol>
        </div>
        <div>
          <h2 class="section__title">Common questions.</h2>
          <div class="faq" style="margin-top: 32px">
            <details><summary>Do you work with small businesses?</summary><p>Yes. We work with companies of any size. Smaller teams often start with one workflow that eats a few hours every day.</p></details>
            <details><summary>What does a project cost?</summary><p>It depends on the workflow and the systems involved. We scope the work with you first, so you know the price before anything is built.</p></details>
            <details><summary>Do we need a technical team?</summary><p>No. We start from how your people work today and build around the tools you already use.</p></details>
            <details><summary>What if AI is not the right answer?</summary><p>Then we will say so. Some problems are better solved with a simpler fix, and we would rather tell you that on the first call.</p></details>
          </div>
        </div>
      </div>
    </section>
'''


def opt(name, label):
    return '              <label class="option"><input type="checkbox" name="%s"> %s</label>' % (name, label)


ASSESS = '''
    <section class="section section--light" aria-label="Self-assessment">
      <div class="container assess-tool">
        <form class="form" id="aiAssessmentForm" novalidate>
          <div class="form__row">
            <div class="form__group">
              <label class="form__label" for="companySize">Company size</label>
              <select class="form__input form__select" id="companySize" required>
                <option value="">Select size</option>
                <option value="1-10">1 to 10 employees</option>
                <option value="11-50">11 to 50 employees</option>
                <option value="51-200">51 to 200 employees</option>
                <option value="200+">More than 200 employees</option>
              </select>
            </div>
            <div class="form__group">
              <label class="form__label" for="industry">Industry</label>
              <select class="form__input form__select" id="industry" required>
                <option value="">Select industry</option>
                <option value="retail">Retail and e-commerce</option>
                <option value="services">Professional services</option>
                <option value="manufacturing">Manufacturing and distribution</option>
                <option value="healthcare">Healthcare</option>
                <option value="finance">Finance</option>
                <option value="home-services">Home and field services</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <fieldset class="fieldset">
            <legend>What is already in place? Tick all that apply.</legend>
            <div class="options">
''' + '\n'.join([opt('hasCloudTools', 'We use cloud-based tools'), opt('hasDataAnalytics', 'We track key business numbers'), opt('hasAutomation', 'Some processes are automated'), opt('hasDigitalMarketing', 'We market online')]) + '''
            </div>
          </fieldset>

          <fieldset class="fieldset">
            <legend>What do you want to improve? Tick all that apply.</legend>
            <div class="options">
''' + '\n'.join([opt('needEfficiency', 'Day-to-day efficiency'), opt('needCustomerService', 'Customer service'), opt('needDataInsights', 'Insight from our data'), opt('needCostReduction', 'Operating costs')]) + '''
            </div>
          </fieldset>

          <div class="form__group">
            <label class="form__label" for="aiKnowledge">How familiar is your team with AI?</label>
            <select class="form__input form__select" id="aiKnowledge">
              <option value="none">Not at all</option>
              <option value="basic">We know the basics</option>
              <option value="moderate">Some of us use it regularly</option>
              <option value="advanced">We have built things with it</option>
            </select>
          </div>

          <button class="btn btn--primary" type="submit">See my result</button>
          <p class="form__status" id="assessmentStatus" role="status" aria-live="polite"></p>
        </form>

        <div class="result" id="assessmentResults" aria-live="polite">
          <p class="result__label">Your readiness score</p>
          <p class="result__score"><span id="readinessScore">0</span> <small>out of 100</small></p>
          <div class="result__bar" aria-hidden="true"><span id="readinessBar"></span></div>
          <p class="result__level" id="readinessLevel"></p>
          <p class="result__empty" id="readinessEmpty">Answer the questions and your result will appear here.</p>

          <div id="readinessDetail" hidden>
            <h3>Recommendations</h3>
            <ul id="aiRecommendations"></ul>
            <h3>Suggested next steps</h3>
            <ul id="nextSteps"></ul>
            <p class="result__note">A rough guide based on your answers, not an audit of your business.</p>

            <form class="result__send" id="emailForm" novalidate>
              <h3>Want a person to look at this?</h3>
              <p>Send us your result and we will reply with our view of where to start.</p>
              <div class="form__hp" aria-hidden="true">
                <label for="assess-website">Leave this field blank</label>
                <input type="text" id="assess-website" name="website" tabindex="-1" autocomplete="off">
              </div>
              <div class="form__group">
                <label class="form__label" for="assess-name">Name <span class="form__optional">(optional)</span></label>
                <input class="form__input" type="text" id="assess-name" name="name" autocomplete="name">
              </div>
              <div class="form__group">
                <label class="form__label" for="assess-email">Work email</label>
                <input class="form__input" type="email" id="assess-email" name="email" autocomplete="email" required>
              </div>
              <div class="form__check">
                <input type="checkbox" id="assess-privacy" name="privacy" required>
                <label for="assess-privacy">I agree to send my answers to VoltMind AI and to be contacted about them. See our <a class="text-link text-link--on-dark" href="privacy.html">privacy policy</a>.</label>
              </div>
              <button class="btn btn--primary btn--block" type="submit">Send my result</button>
              <p class="form__status form__status--on-dark" id="emailStatus" role="status" aria-live="polite"></p>
            </form>
          </div>
        </div>
      </div>
    </section>
'''

def legal(name):
    here = __import__('os').path.dirname(__import__('os').path.abspath(__file__))
    text = open(__import__('os').path.join(here, 'partials', name + '.inc.html'), encoding='utf-8').read()
    # Legal wording is kept exactly as approved; only the page shell around it is new.
    return '''
    <section class="section section--light" aria-label="%s">
      <div class="container">
        <div class="legal">
''' % name + text + '''        </div>
      </div>
    </section>
'''


ESTIMATOR = '''
    <section class="section section--light" aria-label="Savings estimator">
      <div class="container assess-tool">
        <form class="form est" id="estimator" data-estimator novalidate>
          <noscript><p class="est__noscript">This estimator needs JavaScript. The <a href="index.html#roi">quick calculator</a> and the guide <a href="resources.html#estimate-return">How to estimate the return</a> work without it.</p></noscript>

          <fieldset class="fieldset">
            <legend>Repetitive tasks</legend>
            <p class="est__help">Add each task separately. Use the full hourly cost of that time, including benefits and overhead. For the share AI could take over, give a cautious figure and a hopeful one; the estimate shows both.</p>
            <ol class="est__rows" data-est-rows></ol>
            <button class="btn btn--sm est__add" type="button" data-est-add>Add another task</button>
          </fieldset>

          <fieldset class="fieldset">
            <legend>Mistakes and rework <span class="form__optional">(optional)</span></legend>
            <p class="est__help">Late payments, re-sent orders, fixing wrong entries. Count only costs that are not already in the hours above, so nothing is counted twice.</p>
            <div class="est__grid est__grid--4">
              <div class="form__group"><label class="form__label" for="est-e-count">Times per month</label><input class="form__input" id="est-e-count" data-est="errors.count" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 10"></div>
              <div class="form__group"><label class="form__label" for="est-e-cost">Cost each time ($)</label><input class="form__input" id="est-e-cost" data-est="errors.cost" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 80"></div>
              <div class="form__group"><label class="form__label" for="est-e-lo">AI could prevent, from (%)</label><input class="form__input" id="est-e-lo" data-est="errors.lo" type="number" inputmode="decimal" min="0" max="100" step="any"></div>
              <div class="form__group"><label class="form__label" for="est-e-hi">to (%)</label><input class="form__input" id="est-e-hi" data-est="errors.hi" type="number" inputmode="decimal" min="0" max="100" step="any"></div>
            </div>
          </fieldset>

          <fieldset class="fieldset">
            <legend>What it would cost <span class="form__optional">(optional)</span></legend>
            <p class="est__help">Use a quote you have, from us or anyone else. We do not fill these in for you. Leave them blank and the estimate shows savings only.</p>
            <div class="est__grid">
              <div class="form__group"><label class="form__label" for="est-build">One-time setup cost ($)</label><input class="form__input" id="est-build" data-est="build" type="number" inputmode="decimal" min="0" step="any"></div>
              <div class="form__group"><label class="form__label" for="est-monthly">Monthly running cost ($)</label><input class="form__input" id="est-monthly" data-est="monthly" type="number" inputmode="decimal" min="0" step="any"></div>
            </div>
          </fieldset>

          <div class="form__group est__weeks">
            <label class="form__label" for="est-weeks">Working weeks per year</label>
            <input class="form__input" id="est-weeks" data-est="weeks" type="number" inputmode="numeric" min="1" max="52" step="1" value="50">
          </div>
        </form>

        <a class="est-peek" href="#est-result" data-est-peek aria-hidden="true" tabindex="-1"><span class="est-peek__value" data-est-out="peek"></span><span class="est-peek__go">See details</span></a>

        <div class="result est-result" id="est-result" aria-labelledby="est-result-title">
          <p class="result__label" id="est-result-title">Your estimate, per year</p>
          <p class="est-result__range" data-est-out="range">$0</p>
          <p class="est-result__mid" data-est-out="mid"></p>
          <p class="est-result__hours" data-est-out="hours"></p>
          <p class="result__empty" data-est-out="empty">Fill in a task and your estimate appears here.</p>

          <div class="est-result__costs" data-est-out="costs" hidden>
            <h3>After costs</h3>
            <dl class="est-result__list">
              <dt>Saved each month, after running cost</dt><dd data-est-out="monthly"></dd>
              <dt>First-year result</dt><dd data-est-out="year1"></dd>
              <dt>Pays back</dt><dd data-est-out="payback"></dd>
            </dl>
          </div>

          <details class="est-result__how">
            <summary>How this was worked out</summary>
            <ul data-est-out="formula"></ul>
          </details>

          <div class="est-result__actions">
            <a class="btn btn--primary btn--block" data-est-contact href="contact.html">Get a plan for these numbers</a>
            <button class="btn btn--outline btn--block" type="button" data-est-copy>Copy a link to this estimate</button>
          </div>
          <p class="est-result__copied" data-est-out="copied" role="status" aria-live="polite"></p>
          <p class="result__note">An estimate from your own inputs. It is not a quote or a promise of results. The link keeps your numbers in the address only; nothing is stored on our side.</p>
          <p class="sr-only" aria-live="polite" data-est-out="live"></p>
        </div>
      </div>

      <template id="est-row-template">
        <li class="est__row">
          <div class="est__row-head">
            <span class="est__row-num"></span>
            <button class="est__remove" type="button" data-est-remove>Remove</button>
          </div>
          <div class="form__group"><label class="form__label" data-for="label">Task <span class="form__optional">(optional)</span></label><input class="form__input" data-row="label" type="text" maxlength="40" autocomplete="off" placeholder="e.g. Invoice entry"></div>
          <div class="est__grid est__grid--3">
            <div class="form__group"><label class="form__label" data-for="people">People</label><input class="form__input" data-row="people" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 3"></div>
            <div class="form__group"><label class="form__label" data-for="hours">Hours each, per week</label><input class="form__input" data-row="hours" type="number" inputmode="decimal" min="0" max="60" step="any" placeholder="e.g. 6"></div>
            <div class="form__group"><label class="form__label" data-for="rate">Hourly cost ($)</label><input class="form__input" data-row="rate" type="number" inputmode="decimal" min="0" step="any" placeholder="e.g. 35"></div>
          </div>
          <div class="est__grid">
            <div class="form__group"><label class="form__label" data-for="lo">AI could take over, from (%)</label><input class="form__input" data-row="lo" type="number" inputmode="decimal" min="0" max="100" step="any"></div>
            <div class="form__group"><label class="form__label" data-for="hi">to (%)</label><input class="form__input" data-row="hi" type="number" inputmode="decimal" min="0" max="100" step="any"></div>
          </div>
        </li>
      </template>
    </section>
'''


B = '<a class="btn btn--primary" data-magnetic href="{{BOOK}}" target="_blank" rel="noopener">Book a free call</a>'
PAGES = [
    dict(file='solutions.html', slug='solutions', active='solutions', art='flow',
         title='Solutions | VoltMind AI', desc='Workflow automation, custom AI assistants, document processing and AI strategy from VoltMind AI. See example workflows and how each one fits your business.',
         h1='What we build, and how it fits your business.', lead='Three kinds of work, usually combined. Each one starts with a real workflow and ends with something your team uses every day.',
         actions=[B.replace('{{BOOK}}', 'https://voltmindai.zohobookings.com/#/4747189000000052054'), '<a class="btn btn--outline" href="index.html#process">See how we work</a>'],
         body=SOLUTIONS, cta=('Not sure which one you need?', 'Start with a free call. Bring one process that eats your team\'s time and we will tell you honestly whether AI can take it on.')),
    dict(file='about.html', slug='about', active='about', art='core',
         title='About | VoltMind AI', desc='VoltMind AI helps companies of any size put AI to work in day-to-day operations. What we believe, how we work and how to reach us.',
         h1='Practical AI for the work that runs your business.', lead='VoltMind AI helps companies of any size put AI to work in day-to-day operations. We build systems people use, and we judge them by the time and errors they remove.',
         body=ABOUT, cta=('Show us the work you wish ran itself.', 'A free call, no obligation. Bring one process and we will tell you honestly whether AI can take it on.')),
    dict(file='case-studies.html', slug='case-studies', active='', art='done',
         title='Case studies | VoltMind AI', desc='Case studies from VoltMind AI are being prepared. Until they are published, see three example projects that show how typical AI and automation work runs.',
         h1='Case studies are on the way. Here is what a project looks like.', lead='We only publish results we can back with real numbers and a client\'s permission. Until those are ready, these walkthroughs show how typical projects run.',
         body=CASES, cta=('Want to see what it would look like for you?', 'Book a free call. Bring one process and we will sketch the project with you.')),
    dict(file='tools.html', slug='tools', active='tools', art='core',
         title='Free tools | VoltMind AI', desc='Free tools from VoltMind AI: an AI readiness self-assessment, a savings calculator and practical guides. No sign-up needed.',
         h1='Free tools to size up the opportunity.', lead='Use them on your own, with no sign-up. They give you a starting point for a conversation, with us or with anyone else.',
         body=TOOLS, cta=('Ready to talk it through?', 'Book a free call. Bring your result or your numbers and we will tell you where we would start.')),
    dict(file='resources.html', slug='resources', active='', art='chaos',
         title='Practical guides | VoltMind AI', desc='Short, plain guides from VoltMind AI: how to spot work worth automating, estimate the return, question any AI vendor and prepare for a first project.',
         h1='Practical notes on putting AI to work.', lead='Short, plain guides you can use today. Everything is on this page: no downloads and no sign-up wall.',
         body=RESOURCES, cta=('Have a workflow in mind?', 'Book a free call and we will go through it with you.')),
    dict(file='contact.html', slug='contact', active='contact', art='done',
         title='Contact | VoltMind AI', desc='Contact VoltMind AI: send a message, book a free call online, call (615) 549-7229 or email info@voltmindai.co.',
         h1='Tell us about the work you want off your plate.', lead='Send a message, book a call or pick up the phone.',
         body=CONTACT, pre=['js/estimate-core.js?v=1']),
    dict(file='ai-readiness-assessment.html', slug='ai-readiness-assessment', active='', art='chaos',
         title='AI readiness self-assessment | VoltMind AI', desc='A free AI readiness self-assessment from VoltMind AI. Answer a short set of questions to get a score and suggested next steps.',
         h1='AI readiness self-assessment', lead='A short set of questions. You get a score, a plain reading of where you stand and suggested next steps. It is a rough guide, not an audit.',
         body=ASSESS, scripts=['js/ai-assessment.js?v=2'], cta=('Want help with the next step?', 'Book a free call and we will go through your result with you.')),
    dict(file='savings-estimator.html', slug='savings-estimator', active='', art='flow',
         title='Savings estimator | VoltMind AI', desc='A free, detailed savings estimator from VoltMind AI. Add each repetitive task, mistakes and costs to see a range of yearly savings and when it pays back. No sign-up.',
         h1='Savings estimator', lead='A detailed version of our quick calculator. Add each task, the cost of mistakes and what a project would cost, and see a range from your own cautious and hopeful figures.',
         body=ESTIMATOR, pre=['js/estimate-core.js?v=1'], scripts=['js/estimator.js?v=1'],
         cta=('Want a second pair of eyes on these numbers?', 'Book a free call. Bring your estimate and we will tell you honestly which parts AI can take on.')),
    dict(file='privacy.html', slug='privacy', active='', art=None,
         title='Privacy Policy | VoltMind AI', desc='How VoltMind AI collects, uses and protects information from our website, phone lines and text messages.',
         h1='Privacy Policy', lead='How VoltMind AI collects, uses and protects your information.', body=legal('privacy')),
    dict(file='sms-terms.html', slug='sms-terms', active='', art=None,
         title='SMS Terms | VoltMind AI', desc='Terms for VoltMind AI customer care text messages: what you receive, how often, cost, and how to opt out.',
         h1='SMS Terms', lead='Terms for VoltMind AI customer care text messages.', body=legal('sms-terms')),
]
