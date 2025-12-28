import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SubmitDynamicDocumentComponent } from './submit-dynamic-document/submit-dynamic-document.component';
import { DynamicDocumentsListComponent } from './dynamic-documents-list/dynamic-documents-list.component';
import { ListGuard } from './guards/list.guard';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: '', canActivate: [ListGuard, NewVersionNavigationGuard], component: DynamicDocumentsListComponent },
	{ path: 'create', canActivate: [CreateGuard], component: SubmitDynamicDocumentComponent },
	{ path: 'update/:id', canActivate: [UpdateGuard], component: SubmitDynamicDocumentComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DynamicDocumentsRoutingModule {}
