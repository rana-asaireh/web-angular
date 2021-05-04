import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { DictionaryRoutingModule } from './dictionary-routing.module';
import { DictionaryListComponent } from './dictionary-list/dictionary-list.component';

@NgModule({
	declarations: [DictionaryListComponent],
	imports: [CommonModule, DictionaryRoutingModule],
})
export class DictionaryModule {}
