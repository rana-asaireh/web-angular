import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraFieldValuesModalComponent } from './extra-field-values-modal.component';

describe('ExtraFieldValuesModalComponent', () => {
	let component: ExtraFieldValuesModalComponent;
	let fixture: ComponentFixture<ExtraFieldValuesModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraFieldValuesModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraFieldValuesModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
