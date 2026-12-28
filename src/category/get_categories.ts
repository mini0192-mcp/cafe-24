import { cafe24, shopNo } from "../config/cafe24_config.js";

interface Cafe24Category {
  category_no: number;
  category_depth: number;
  parent_category_no: number;
  category_name: string;
  full_category_name?: string | string[];
  full_category_no?: string | string[];
}
interface CategoryTree {
  categoryNo: number;
  categoryName: string;
  children: CategoryTree[];
}
interface CategoriesResponse {
  categories: Cafe24Category[];
}

async function getCategories(parentCategoryNo = 1): Promise<CategoryTree[]> {
  try {
    const response = await cafe24.get<CategoriesResponse>("/admin/categories", {
      params: {
        shop_no: shopNo,
        limit: 100,
        offset: 0,
        parent_category_no: parentCategoryNo,
      },
    });
    return Promise.all(
      response.data.categories.map(async (category): Promise<CategoryTree> => ({
        categoryNo: category.category_no,
        categoryName: category.category_name,
        children: await getCategories(category.category_no),
      })),
    );
  } catch (error: unknown) {
    throw error;
  }
}

export default getCategories;
