import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopKeywordsSearchedComponent } from './top-keywords-searched.component';

describe('TopKeywordsSearchedComponent', () => {
	let component: TopKeywordsSearchedComponent;
	let fixture: ComponentFixture<TopKeywordsSearchedComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TopKeywordsSearchedComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TopKeywordsSearchedComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
