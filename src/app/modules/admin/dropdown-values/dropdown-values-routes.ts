import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobSeekerComponent } from '../job-seeker/job-seeker.component';
import JobSeekerRoutes from '../job-seeker/job-seeker-routes';

const routes: Routes = [{ path: 'job-seeker', component: JobSeekerComponent, children: JobSeekerRoutes }];

export default routes;
