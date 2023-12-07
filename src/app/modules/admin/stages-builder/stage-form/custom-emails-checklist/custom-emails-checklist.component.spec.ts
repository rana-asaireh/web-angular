import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomEmailsChecklistComponent } from './custom-emails-checklist.component';

describe('CustomEmailsChecklistComponent', () => {
	let component: CustomEmailsChecklistComponent;
	let fixture: ComponentFixture<CustomEmailsChecklistComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CustomEmailsChecklistComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CustomEmailsChecklistComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
