import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { CareerFairEventDetailsComponent } from './career-fair-event-details/career-fair-event-details.component';
import { CareerFairEventsFormComponent } from './career-fair-events-form/career-fair-events-form.component';
import { CareerFairEventsListComponent } from './career-fair-events-list/career-fair-events-list.component';
import { CreateGuard } from './guards/create.guard';
import { DetailsGuard } from './guards/details.guard';
import { ListGuard } from './guards/list.guard';
import { UpdateGuard } from './guards/update.guard';

const routes: Routes = [
	{
		path: '',
		canActivate: [ListGuard, NewVersionNavigationGuard],
		component: CareerFairEventsListComponent,
	},
	{
		path: 'create',
		canActivate: [CreateGuard],
		component: CareerFairEventsFormComponent,
	},
	{
		path: 'update/:id',
		canActivate: [UpdateGuard],
		component: CareerFairEventsFormComponent,
	},
	{
		path: 'details/:id',
		canActivate: [DetailsGuard],
		component: CareerFairEventDetailsComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class CareerFairRoutingModule {}
