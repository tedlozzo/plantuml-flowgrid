# Recipe blog

A separate repository will hold a recipe site where every recipe has an FRN grid. This page sets the
rules that connect it to the library.

## Choosing recipes

Start from dishes that are popular on Instagram, then make the recipe our own:

1. Collect popular dishes by hand, with links. Do not scrape Instagram.
2. Compare several versions of the dish, then cook and adjust it.
3. Write the ingredients, steps and story in our own words. Take our own photos.
4. Credit and link the post that inspired it.

In the US, a plain ingredient list is not protected by copyright, but creative descriptions and photos
can be ([Circular 33](https://www.copyright.gov/circs/circ33.pdf)). Rules differ by country.

## One source file per recipe

Each recipe is one structured file. The build creates everything else from it, so the versions cannot
disagree:

| Output | For |
| --- | --- |
| FRN grid as SVG, with a text description | Readers |
| Ingredients and numbered steps as HTML | Readers, screen readers, search engines and AI assistants |
| `schema.org/Recipe` JSON-LD | Search results |
| FRN source in a copyable code block, and as a `.puml` file | PlantUML users and AI assistants |
| Entry in `llms.txt` | AI assistants |
| Image of the grid with `$source`, the page address and a QR code | Instagram |

## Search and AI checklist

- Google requires `name` and `image` for recipe results, and recommends `recipeIngredient`,
  `recipeInstructions`, `recipeYield` and times
  ([docs](https://developers.google.com/search/docs/appearance/structured-data/recipe)).
- Provide 16x9, 4x3 and 1x1 images of the dish. The grid is not the main image.
- The page must be readable without JavaScript.
- Link every grid to a short "How to read FRN" page, with one stable definition of the notation.
- Allow AI crawlers in `robots.txt`.

`llms.txt` is a proposed convention. We found no proof that it improves AI answers, so plain HTML and
structured data come first.

## Start small

Publish ten tested recipes before adding features. Then check which ones people find and save, and
write more like those.
