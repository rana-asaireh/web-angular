import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RecruiterGradientBarComponent } from './recruiter-gradient-bar.component';

describe('RecruiterGradientBarComponent', () => {
	let component: RecruiterGradientBarComponent;
	let fixture: ComponentFixture<RecruiterGradientBarComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RecruiterGradientBarComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RecruiterGradientBarComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
