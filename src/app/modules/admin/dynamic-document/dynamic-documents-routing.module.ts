import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitDynamicDocumentComponent } from './submit-dynamic-document/submit-dynamic-document.component';
import { DynamicDocumentsListComponent } from './dynamic-documents-list/dynamic-documents-list.component';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';
import { OLD_PATHS } from '@new-version-app/constants/routes.constants';

const routes: Routes = [
	{ path: '', canActivate: [NewVersionNavigationGuard], component: DynamicDocumentsListComponent },
	{ path: 'create', canActivate: [NewVersionNavigationGuard], component: SubmitDynamicDocumentComponent },
	{
		path: 'update/:id',
		canActivate: [NewVersionNavigationGuard],
		component: SubmitDynamicDocumentComponent,
		data: { fullPath: OLD_PATHS.UPDATE_DYNAMIC_DOCUMENT },
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DynamicDocumentsRoutingModule {}
