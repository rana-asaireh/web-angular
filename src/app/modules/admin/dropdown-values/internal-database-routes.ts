import { Routes } from '@angular/router';
import { CategoriesComponent } from './categories/categories.component';
import { CurrentStatusesComponent } from './current-statuses/current-statuses.component';
import { PerformanceResultsComponent } from './performance-results/performance-results.component';
import { ProductsComponent } from './products/products.component';
import { KeyTalentsComponent } from './key-talents/key-talents.component';
import { SpecialtiesComponent } from './specialties/specialties.component';

const routes: Routes = [
	{ path: 'current-statuses', component: CurrentStatusesComponent },
	{ path: 'performance-results', component: PerformanceResultsComponent },
	{ path: 'key-talents', component: KeyTalentsComponent },
	{ path: 'categories', component: CategoriesComponent },
	{ path: 'products', component: ProductsComponent },
	{ path: 'specialties', component: SpecialtiesComponent },
];

export default routes;
