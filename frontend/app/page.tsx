"use client";

import { useState } from "react";

type Meetup = {
  id: string;
  title: string;
  category: string;
  schedule: string;
  place: string;
  description: string;
  supplies: string[];
};

const meetups: Meetup[] = [
  {
    id: "meetup-1",
    title: "주말 러닝 모임",
    category: "운동",
    schedule: "토요일 09:00",
    place: "시민공원 정문",
    description: "함께 30분 동안 가볍게 달리는 모임",
    supplies: ["운동화", "물"],
  },
  {
    id: "meetup-2",
    title: "웹 개발 스터디",
    category: "스터디",
    schedule: "일요일 14:00",
    place: "학습실 201호",
    description: "공부한 내용을 공유하고 함께 실습하는 모임",
    supplies: ["노트북", "충전기"],
  },
  {
    id: "meetup-3",
    title: "책 읽는 저녁",
    category: "취미",
    schedule: "금요일 19:00",
    place: "작은도서관",
    description: "읽고 있는 책을 소개하고 이야기하는 모임",
    supplies: ["읽고 있는 책"],
  },
];

const ALL_CATEGORY = "전체";
const categories = [ALL_CATEGORY, "운동", "스터디", "취미"];

// 원본 meetups는 그대로 두고, 분류와 제목 검색어를 모두 만족하는 모임만 새 배열로 만든다.
function getVisibleMeetups(category: string, query: string) {
  const keyword = query.trim().toLowerCase();
  return meetups.filter(
    (meetup) =>
      (category === ALL_CATEGORY || meetup.category === category) &&
      meetup.title.toLowerCase().includes(keyword),
  );
}

export default function Home() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);
  const [searchQuery, setSearchQuery] = useState("");
  // 관심 모임 ID 목록. 필터와 따로 두어 분류·검색·초기화 후에도 유지되고, 새로고침하면 비워진다.
  const [interestedIds, setInterestedIds] = useState<string[]>([]);

  const visibleMeetups = getVisibleMeetups(selectedCategory, searchQuery);
  // 화면에 보이는 모임 안에서만 찾아서, 목록과 상세가 어긋나지 않게 한다.
  const selectedMeetup = visibleMeetups.find(
    (meetup) => meetup.id === selectedId,
  );

  // 조건이 바뀐 뒤 선택한 모임이 목록에 없으면 상세를 닫는다.
  function closeDetailIfHidden(category: string, query: string) {
    const stillVisible = getVisibleMeetups(category, query).some(
      (meetup) => meetup.id === selectedId,
    );
    if (!stillVisible) {
      setSelectedId(null);
    }
  }

  function handleCategoryChange(category: string) {
    setSelectedCategory(category);
    closeDetailIfHidden(category, searchQuery);
  }

  function handleSearchChange(query: string) {
    setSearchQuery(query);
    closeDetailIfHidden(selectedCategory, query);
  }

  // "전체"와 빈 검색어에서는 모든 모임이 보이므로 열린 상세를 닫을 필요가 없다.
  function handleResetFilters() {
    setSelectedCategory(ALL_CATEGORY);
    setSearchQuery("");
  }

  // 관심만 바꾸고 selectedId는 건드리지 않아, 열어 둔 상세가 그대로 유지된다.
  function toggleInterest(id: string) {
    setInterestedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  return (
    <div className="page">
      <header className="site-header">
        <h1 className="site-title">모임한칸</h1>
        <p className="site-subtitle">가까운 소모임을 둘러보세요</p>
      </header>

      <main className="content">
        <section aria-labelledby="list-heading">
          <h2 id="list-heading" className="section-title">
            모임 목록
          </h2>
          <div className="filter-bar">
            <div
              className="category-filter"
              role="group"
              aria-label="분류로 모임 보기"
            >
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={
                    category === selectedCategory
                      ? "button button-primary"
                      : "button button-secondary"
                  }
                  onClick={() => handleCategoryChange(category)}
                  aria-pressed={category === selectedCategory}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="search-group">
              <input
                type="search"
                className="search-input"
                placeholder="모임 제목 검색"
                aria-label="모임 제목 검색"
                value={searchQuery}
                onChange={(event) => handleSearchChange(event.target.value)}
              />
              <button
                type="button"
                className="button button-secondary"
                onClick={handleResetFilters}
              >
                조건 초기화
              </button>
            </div>
          </div>
          <p className="result-count" role="status">
            {selectedCategory} · {visibleMeetups.length}개
          </p>
          <p className="interest-count" role="status">
            관심 모임 {interestedIds.length}개
          </p>
          {visibleMeetups.length === 0 && (
            <p className="detail-empty">조건에 맞는 모임이 없어요.</p>
          )}
          <ul className="meetup-list">
            {visibleMeetups.map((meetup) => (
              <li
                key={meetup.id}
                data-meetup-id={meetup.id}
                className={
                  meetup.id === selectedId
                    ? "meetup-card is-selected"
                    : "meetup-card"
                }
              >
                {meetup.id === selectedId && (
                  <p className="selected-badge">선택했습니다</p>
                )}
                <span className="meetup-category">{meetup.category}</span>
                <h3 className="meetup-title">{meetup.title}</h3>
                <p className="meetup-schedule">{meetup.schedule}</p>
                <div className="card-actions">
                  <button
                    type="button"
                    className="button button-primary"
                    onClick={() => setSelectedId(meetup.id)}
                    aria-pressed={meetup.id === selectedId}
                  >
                    상세 보기
                  </button>
                  <button
                    type="button"
                    className={
                      interestedIds.includes(meetup.id)
                        ? "button interest-button is-interested"
                        : "button interest-button"
                    }
                    onClick={() => toggleInterest(meetup.id)}
                    aria-pressed={interestedIds.includes(meetup.id)}
                  >
                    {interestedIds.includes(meetup.id)
                      ? "♥ 관심 해제"
                      : "♡ 관심 추가"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="detail"
          aria-labelledby="detail-heading"
          aria-live="polite"
        >
          <h2 id="detail-heading" className="section-title">
            모임 상세
          </h2>
          {selectedMeetup ? (
            <div className="detail-card">
              <h3 className="detail-title">{selectedMeetup.title}</h3>
              <dl className="detail-info">
                <div className="detail-row">
                  <dt>일시</dt>
                  <dd>{selectedMeetup.schedule}</dd>
                </div>
                <div className="detail-row">
                  <dt>장소</dt>
                  <dd>{selectedMeetup.place}</dd>
                </div>
                <div className="detail-row">
                  <dt>소개</dt>
                  <dd>{selectedMeetup.description}</dd>
                </div>
                <div className="detail-row">
                  <dt>준비물</dt>
                  <dd>
                    <ul className="supply-list">
                      {selectedMeetup.supplies.map((supply) => (
                        <li key={supply}>{supply}</li>
                      ))}
                    </ul>
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setSelectedId(null)}
              >
                상세 닫기
              </button>
            </div>
          ) : (
            <p className="detail-empty">
              모임 카드의 상세 보기 버튼을 눌러 주세요.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
