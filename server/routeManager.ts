import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

interface CategoryRoute {
  name: string;
  nameAr: string;
  slug: string;
}

export class RouteManager {
  private appTsxPath = join(process.cwd(), 'client/src/App.tsx');
  private categoryPagePath = join(process.cwd(), 'client/src/pages/AdminControlledCategoryPage.tsx');

  async addCategoryRoute(category: CategoryRoute): Promise<void> {
    try {
      // 1. Add route to App.tsx
      await this.addRouteToApp(category);
      
      // 2. Add category mapping to AdminControlledCategoryPage.tsx  
      await this.addCategoryMapping(category);
      
      console.log(`✅ Auto-created page route for category: ${category.name} (${category.nameAr})`);
    } catch (error) {
      console.error('❌ Failed to create category route:', error);
      throw error;
    }
  }

  private async addRouteToApp(category: CategoryRoute): Promise<void> {
    const content = readFileSync(this.appTsxPath, 'utf8');
    
    // Find the insertion point after the religion route
    const religionRoutePattern = /(<Route path="\/religion">\s*{\(\) => <AdminControlledCategoryPage category="religion" \/>}\s*<\/Route>)/;
    
    if (!religionRoutePattern.test(content)) {
      throw new Error('Could not find religion route insertion point in App.tsx');
    }

    // Create the new route entries
    const newRoutes = `$1
      <Route path="/${category.slug}">
        {() => <AdminControlledCategoryPage category="${category.name.toLowerCase()}" />}
      </Route>
      <Route path="/category/${category.slug}">
        {() => <AdminControlledCategoryPage category="${category.name.toLowerCase()}" />}
      </Route>`;

    const updatedContent = content.replace(religionRoutePattern, newRoutes);
    writeFileSync(this.appTsxPath, updatedContent, 'utf8');
  }

  private async addCategoryMapping(category: CategoryRoute): Promise<void> {
    const content = readFileSync(this.categoryPagePath, 'utf8');
    
    // Find the categoryMapping object
    const mappingPattern = /('religion': { nameAr: 'دين', nameEn: 'Religion' })\s*}/;
    
    if (!mappingPattern.test(content)) {
      throw new Error('Could not find categoryMapping in AdminControlledCategoryPage.tsx');
    }

    // Add the new category mapping
    const newMapping = `$1,
  '${category.name.toLowerCase()}': { nameAr: '${category.nameAr}', nameEn: '${category.name}' }
}`;

    const updatedContent = content.replace(mappingPattern, newMapping);
    writeFileSync(this.categoryPagePath, updatedContent, 'utf8');
  }

  async removeCategoryRoute(categoryName: string): Promise<void> {
    try {
      // Remove from App.tsx
      await this.removeRouteFromApp(categoryName);
      
      // Remove from category mapping
      await this.removeCategoryMapping(categoryName);
      
      console.log(`✅ Auto-removed page route for category: ${categoryName}`);
    } catch (error) {
      console.error('❌ Failed to remove category route:', error);
      throw error;
    }
  }

  private async removeRouteFromApp(categoryName: string): Promise<void> {
    const content = readFileSync(this.appTsxPath, 'utf8');
    const lowerName = categoryName.toLowerCase();
    
    // Remove both route patterns
    const routePattern1 = new RegExp(`\\s*<Route path="\\/${lowerName}">\\s*{\\(\\) => <AdminControlledCategoryPage category="${lowerName}" \\/>}\\s*<\\/Route>`, 'g');
    const routePattern2 = new RegExp(`\\s*<Route path="\\/category\\/${lowerName}">\\s*{\\(\\) => <AdminControlledCategoryPage category="${lowerName}" \\/>}\\s*<\\/Route>`, 'g');
    
    let updatedContent = content.replace(routePattern1, '');
    updatedContent = updatedContent.replace(routePattern2, '');
    
    writeFileSync(this.appTsxPath, updatedContent, 'utf8');
  }

  private async removeCategoryMapping(categoryName: string): Promise<void> {
    const content = readFileSync(this.categoryPagePath, 'utf8');
    const lowerName = categoryName.toLowerCase();
    
    // Remove the category mapping line
    const mappingPattern = new RegExp(`\\s*'${lowerName}': { nameAr: '[^']+', nameEn: '[^']+' },?`, 'g');
    const updatedContent = content.replace(mappingPattern, '');
    
    writeFileSync(this.categoryPagePath, updatedContent, 'utf8');
  }
}