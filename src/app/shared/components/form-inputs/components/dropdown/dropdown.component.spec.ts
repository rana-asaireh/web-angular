import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropdownComponent } from './dropdown.component';
import {
	TranslateCompiler,
	TranslateLoader,
	TranslateModule,
	TranslateService,
	TranslateStore,
} from '@ngx-translate/core';

describe('DropdownComponent', () => {
	let component: DropdownComponent;
	let fixture: ComponentFixture<DropdownComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DropdownComponent],
			imports: [TranslateModule],
			providers: [TranslateService, TranslateStore, TranslateLoader, TranslateCompiler]
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DropdownComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
