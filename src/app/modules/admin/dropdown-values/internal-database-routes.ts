import { Routes } from '@angular/router';
import { CategoriesComponent } from './categories/categories.component';
import { CurrentStatusesComponent } from './current-statuses/current-statuses.component';
import { PerformanceResultsComponent } from './performance-results/performance-results.component';
import { ProductsComponent } from './products/products.component';
import { KeyTalentsComponent } from './key-talents/key-talents.component';
import { SpecialtiesComponent } from './specialties/specialties.component';
import { ProjectFieldsComponent } from './project-fields/project-fields.component';
import { ProjectSubfieldsComponent } from './project-subfields/project-subfields.component';
import { SpecialtiesTypesComponent } from './specialties-types/specialties-types.component';
import { SpecialtiesLevelsComponent } from './specialties-levels/specialties-levels.component';

const routes: Routes = [
	{ path: 'current-statuses', component: CurrentStatusesComponent },
	{ path: 'current-statuses/:page', component: CurrentStatusesComponent },
	{ path: 'performance-results', component: PerformanceResultsComponent },
	{ path: 'performance-results/:page', component: PerformanceResultsComponent },
	{ path: 'key-talents', component: KeyTalentsComponent },
	{ path: 'key-talents/:page', component: KeyTalentsComponent },
	{ path: 'categories', component: CategoriesComponent },
	{ path: 'categories/:page', component: CategoriesComponent },
	{ path: 'products', component: ProductsComponent },
	{ path: 'products/:page', component: ProductsComponent },
	{ path: 'specialties', component: SpecialtiesComponent },
	{ path: 'specialties/:page', component: SpecialtiesComponent },
	{ path: 'project-fields', component: ProjectFieldsComponent },
	{ path: 'project-fields/:page', component: ProjectFieldsComponent },
	{ path: 'project-subfields', component: ProjectSubfieldsComponent },
	{ path: 'project-subfields/:page', component: ProjectSubfieldsComponent },
	{ path: 'specialties-types', component: SpecialtiesTypesComponent },
	{ path: 'specialties-types/:page', component: SpecialtiesTypesComponent },
	{ path: 'specialties-levels', component: SpecialtiesLevelsComponent },
	{ path: 'specialties-levels/:page', component: SpecialtiesLevelsComponent },
];

export default routes;
