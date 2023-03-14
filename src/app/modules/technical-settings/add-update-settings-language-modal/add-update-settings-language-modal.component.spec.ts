import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddUpdateSettingsLanguageModalComponent } from './add-update-settings-language-modal.component';

describe('AddUpdateSettingsLanguageModalComponent', () => {
	let component: AddUpdateSettingsLanguageModalComponent;
	let fixture: ComponentFixture<AddUpdateSettingsLanguageModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AddUpdateSettingsLanguageModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AddUpdateSettingsLanguageModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
