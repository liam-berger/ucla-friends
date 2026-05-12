# Friends Home Page - Figma MCP Prompt

Use this prompt in your Figma MCP client to generate the mobile home page.

---

Create a **single mobile frame** for iPhone 15 size (393 x 852) named `Friends - Home`.

Design direction:
- Product: UCLA social event planner for meeting new people through shared activities.
- Tone: warm, social, campus-friendly.
- Visual style: clean card-based layout with rounded corners.
- Color palette:
  - Background: #F4F1EA
  - Primary: #0B4F6C
  - Secondary: #1F7A8C
  - Accent: #F59E0B
  - Text primary: #111827
  - Text secondary: #4B5563
  - Surface: #FFFFFF
- Typography:
  - Title: 32 bold
  - Section header: 20 semibold
  - Card title: 16 semibold
  - Body: 14 regular
  - Metadata: 12 regular

Layout (top to bottom):
1. Safe area top padding 20.
2. Header block:
   - Title text: `Friends`
   - Subtitle: `Meet Bruins through shared plans.`
3. Welcome banner card:
   - Light amber background (#FFF8E8), amber border (#F59E0B), radius 12.
   - Text 1: `Hi, Maya`
   - Text 2: `2nd Year | Joined events: 3`
4. Filter chips row (horizontal):
   - Chips: `All` (selected), `Dorms`, `Classes`, `Parties`, `Outdoors`
   - Selected chip uses primary background and white text.
5. Primary CTA card:
   - Title: `Create Event`
   - Subtext: `Post plans from “Dinner in 1 hour” to weekend trips.`
   - Button: `Post Event` (primary color, white text)
6. Discovery feed section title: `Discover Events`
7. Three stacked event cards with spacing 10:
   Card structure for each:
   - Event title (16 semibold)
   - Meta line (category + time)
   - Location line
   - Description text
   - Host + attendees count line
   - Button state:
     - Card 1: `Join Event`
     - Card 2: `Joined` (disabled style)
     - Card 3: `Full` (disabled style)

Use these sample events:
- Card 1:
  - Title: `Dinner at B-Plate`
  - Meta: `Dorms - Today, 6:30 PM`
  - Location: `B-Plate, Sunset Village`
  - Description: `Quick dinner run in one hour. Open to new people.`
  - Host/Attendees: `Host: Maya | 2/6`
- Card 2:
  - Title: `Math 33A Study Sprint`
  - Meta: `Classes - Today, 7:30 PM`
  - Location: `Powell Library`
  - Description: `Final prep + practice set in Powell.`
  - Host/Attendees: `Host: Arjun | 4/8`
- Card 3:
  - Title: `Sunrise Hike at Temescal`
  - Meta: `Outdoors - Saturday, 5:45 AM`
  - Location: `Meet at De Neve Turnaround`
  - Description: `Carpool leaves early. Bring water and snacks.`
  - Host/Attendees: `Host: Nina | 10/10`

8. Bottom tab bar (fixed look inside frame):
   - Tabs: `Events` (active), `Messages`, `Safety`
   - Active tab in primary color.

Auto-layout requirements:
- Use vertical auto-layout for root content with 12 spacing and 16 horizontal padding.
- Cards should be full-width within content area.
- Keep all text layers named and grouped semantically (Header, Banner, Filters, CreateCard, Feed, TabBar).

Export setup:
- Keep everything editable.
- Name page `Mobile MVP`.
- Name frame `Friends - Home v1`.

---

After generation, return a summary of created layers and any spacing/overflow adjustments made.
