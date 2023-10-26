import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InviewsActionFormComponent } from './inviews-action-form.component';

describe('InviewsActionFormComponent', () => {
	let component: InviewsActionFormComponent;
	let fixture: ComponentFixture<InviewsActionFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InviewsActionFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InviewsActionFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
