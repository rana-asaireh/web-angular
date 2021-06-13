import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HighestEducationFormComponent } from './highest-education-form.component';

describe('HighestEducationFormComponent', () => {
	let component: HighestEducationFormComponent;
	let fixture: ComponentFixture<HighestEducationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [HighestEducationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(HighestEducationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
