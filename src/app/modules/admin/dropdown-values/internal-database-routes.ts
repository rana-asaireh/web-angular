import { Routes } from '@angular/router';
import { CategoriesComponent } from './categories/categories.component';
import { CurrentStatusesComponent } from './current-statuses/current-statuses.component';
import { PerformanceResultsComponent } from './performance-results/performance-results.component';
import { ProductsComponent } from './products/products.component';
import { SkillLevelsComponent } from './skill-levels/skill-levels.component';
import { SpecialtiesComponent } from './specialties/specialties.component';

const routes: Routes = [
	{ path: 'current-statuses', component: CurrentStatusesComponent },
	{ path: 'performance-results', component: PerformanceResultsComponent },
	{ path: 'skill-levels', component: SkillLevelsComponent },
	{ path: 'categories', component: CategoriesComponent },
	{ path: 'products', component: ProductsComponent },
	{ path: 'specialties', component: SpecialtiesComponent },
];

export default routes;
