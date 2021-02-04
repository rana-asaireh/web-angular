import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { TemplatesContainerComponent } from './templates-container/templates-container.component';

const routes: Routes = [{ path: '', component: TemplatesContainerComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class EmailTemplatesRoutingModule {}
