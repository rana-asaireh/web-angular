import { NgModule } from '@angular/core';
import { Routes } from '@angular/router';
import { CountriesAndCitiesComponent } from './countries-and-cities/countries-and-cities.component';
import { EducationLevelsComponent } from './education-levels/education-levels.component';
import { FunctionalAreasComponent } from './functional-area/functional-areas.component';
import { SectorsComponent } from './sectors/sectors.component';
import { UniversitiesComponent } from './universities/universities.component';

const routes: Routes = [
	{ path: 'sectors', component: SectorsComponent },
	{ path: 'functional-areas', component: FunctionalAreasComponent },
	{ path: 'countries-and-cities', component: CountriesAndCitiesComponent },
	{ path: 'education-levels', component: EducationLevelsComponent },
	{ path: 'universities', component: UniversitiesComponent },
];

export default routes;
