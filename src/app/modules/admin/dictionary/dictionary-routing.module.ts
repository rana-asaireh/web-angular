import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DictionaryListComponent } from './dictionary-list/dictionary-list.component';
import { ListGuard } from './guards/list.guard';

const routes: Routes = [
	{ path: 'dictionary-list/:category', component: DictionaryListComponent, canActivate: [ListGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DictionaryRoutingModule {}
