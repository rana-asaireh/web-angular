import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobSeekerComponent } from './job-seeker/job-seeker.component';
import { JobPostComponent } from './job-post/job-post.component';
import JobSeekerRoutes from './job-seeker/job-seeker-routes';
import JobPostRoutes from './job-post/job-post-routes';

const routes: Routes = [
	{ path: 'job-seeker', component: JobSeekerComponent, children: JobSeekerRoutes },
	{ path: 'job-post', component: JobPostComponent, children: JobPostRoutes },
];

export default routes;
