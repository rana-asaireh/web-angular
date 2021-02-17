import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraDetailsFieldsComponent } from './extra-details-fields.component';

describe('ExtraDetailsFieldsComponent', () => {
	let component: ExtraDetailsFieldsComponent;
	let fixture: ComponentFixture<ExtraDetailsFieldsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraDetailsFieldsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraDetailsFieldsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
