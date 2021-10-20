import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { InternalDatabaseListComponent } from './internal-database-list/internal-database-list.component';

const routes: Routes = [{ path: 'list', component: InternalDatabaseListComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
