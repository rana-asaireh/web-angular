import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { JobQuestionsBuilderListComponent } from './job-questions-builder-list/job-questions-builder-list.component';
import { SubmitJobQuestionGroupComponent } from './submit-job-question-group/submit-job-question-group.component';
import { UpdateGuard } from './guards/update.guard';
import { CreateGuard } from './guards/create.guard';
import { ListGuard } from './guards/list.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', component: JobQuestionsBuilderListComponent, canActivate: [ListGuard, NewVersionNavigationGuard] },
	{ path: 'create', component: SubmitJobQuestionGroupComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: SubmitJobQuestionGroupComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class JobQuestionsBuilderRoutingModule {}
