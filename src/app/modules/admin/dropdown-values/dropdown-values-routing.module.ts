import { RouterModule, Routes } from '@angular/router';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { JobPostComponent } from './job-post/job-post.component';
import JobSeekerRoutes from './job-seeker/job-seeker-routes';
import JobPostRoutes from './job-post/job-post-routes';
import { NgModule } from '@angular/core';
import { CurrentStatusesComponent } from './current-statuses/current-statuses.component';
import { PerformanceResultsComponent } from './performance-results/performance-results.component';
import { SkillLevelsComponent } from './skill-levels/skill-levels.component';
import { CategoriesComponent } from './categories/categories.component';
import { ProductsComponent } from './products/products.component';
import { SpecialtiesComponent } from './specialties/specialties.component';

const routes: Routes = [
	{ path: 'job-seeker', component: JobSeekerComponent, children: JobSeekerRoutes },
	{ path: 'job-post', component: JobPostComponent, children: JobPostRoutes },
	{ path: 'current-statuses', component: CurrentStatusesComponent },
	{ path: 'performance-results', component: PerformanceResultsComponent },
	{ path: 'skill-levels', component: SkillLevelsComponent },
	{ path: 'categories', component: CategoriesComponent },
	{ path: 'products', component: ProductsComponent },
	{ path: 'specialties', component: SpecialtiesComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DropdownValuesRoutingModule {}
