import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopWordsSearchComponent } from './top-words-search.component';

describe('TopWordsSearchComponent', () => {
	let component: TopWordsSearchComponent;
	let fixture: ComponentFixture<TopWordsSearchComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TopWordsSearchComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TopWordsSearchComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
