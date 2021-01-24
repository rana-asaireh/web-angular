import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExperienceLevelsComponent } from './experience-levels.component';

describe('ExperienceLevelsComponent', () => {
	let component: ExperienceLevelsComponent;
	let fixture: ComponentFixture<ExperienceLevelsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExperienceLevelsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExperienceLevelsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
