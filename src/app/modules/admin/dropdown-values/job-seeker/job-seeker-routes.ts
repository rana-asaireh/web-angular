import { NgModule } from '@angular/core';
import { Routes } from '@angular/router';
import { FunctionalAreasComponent } from './functional-area/functional-areas.component';
import { SectorsComponent } from './sectors/sectors.component';

const routes: Routes = [
	{ path: 'sectors', component: SectorsComponent },
	{ path: 'functional-areas', component: FunctionalAreasComponent },
];

export default routes;
