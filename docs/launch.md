# Launch and article

Audience: engineers who write docs as code, then people who cook.

The timing is good. Cooking For Engineers' recipe tables
[went viral in 2026](https://www.fastcompany.com/91582535/recipe-table-design), so many readers know the
idea. The new part is that FlowGrid draws the table from text, in a tool they already use.

## Before launch

- [ ] Release 0.1 is out, and the README example renders on the public PlantUML server.
- [ ] Ted has written to Michael Chu to show the project, credit the idea and ask about the notation's
      status. His site has carried a "Patent Pending" notice. RecipeTables reports that the application
      went nowhere. We have not confirmed this with a patent office.
- [ ] Three people outside the project have drawn a recipe using only the README.

## Article by Ted Lozzo

Working title: **"A recipe is a dependency graph. So I taught PlantUML to draw one."**

1. One Bolognese recipe, first as prose, then as a grid. Let the picture do the work.
2. Where the idea comes from: Michael Chu's tables, with a link.
3. How to read a grid in three sentences.
4. The trick: PlantUML tables cannot merge cells downward, so macros draw an SVG sprite.
5. Why the grid never has gaps: each result is used once, so the process is a tree.
6. What random tests caught that examples did not.
7. The same grid for a release pipeline.
8. What it cannot show: loops, conditions and split mixtures.
9. Try it, and a link to good first issues.

Publish on Ted's own site or blog first, then cross-post with a canonical link.

## Where to share

| Channel | Angle |
| --- | --- |
| Hacker News, "Show HN" | The working tool, with a link to the repository |
| PlantUML forum | A new library, and what would make it useful |
| Reddit, in communities that allow project posts | The Bolognese grid, with the source in a comment |
| LinkedIn | Process diagrams for engineering teams |
| dev.to | Cross-post of the article |

Space posts a few days apart, answer comments, and read each community's rules first.

## Measure

Count what shows real use: public files that include `flowgrid`, issues from new people, and outside
contributors. Stars are secondary. Review four weeks after launch.
