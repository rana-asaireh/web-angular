import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmsEditorFormComponent } from './sms-editor-form.component';

describe('SmsEditorFormComponent', () => {
	let component: SmsEditorFormComponent;
	let fixture: ComponentFixture<SmsEditorFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SmsEditorFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SmsEditorFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
