# Mô tả bài toán dự án (Problem Statement) - Milestone M0

## Thông tin sinh viên & Đề tài
- **Họ và tên sinh viên:** Võ Chiếu Quân
- **Đề tài dự án:** Nền tảng Điều phối & Tự động hóa Quy trình Kiểm thử Phần mềm Thông minh (AI-Powered QA Orchestration Platform)

---

## 1. Người dùng cụ thể (Target Users)
Nền tảng hướng đến:
1. **QA Lead / QA Manager:** Người chịu trách nhiệm thiết kế kế hoạch kiểm thử (Test Plan), phân bổ tài nguyên và theo dõi tiến độ release sản phẩm.
2. **Software Engineers & Automation Testers:** Các lập trình viên và kiểm thử viên cần chạy regression test, viết integration test và phân tích lỗi sau mỗi đợt CI/CD build.
3. **Product Owner / Engineering Manager:** Người cần cái nhìn tổng quan về chất lượng sản phẩm (Quality Metrics, Bug Density, Flaky Test Ratio) theo thời gian thực để ra quyết định triển khai (Go/No-Go release).

---

## 2. Nỗi đau thực tế (Real-world Pain Points)
Trong quy trình phát triển và kiểm thử phần mềm hiện nay tại các doanh nghiệp vừa và lớn:
1. **Flaky Test gây lãng phí thời gian khủng khiếp:** Các bộ test tự động (Selenium, Playwright, Cypress) thường xuyên bị fail giả (false failure do network lag, race condition hoặc animation). Đội ngũ QA phải tốn từ 2 - 4 giờ mỗi ngày để chạy lại thủ công (re-run) và điều tra từng log lỗi không thực chất.
2. **Báo cáo phân mảnh, thiếu liên kết:** Kết quả test nằm rải rác ở nhiều nơi (Jenkins, GitHub Actions, Allure report, Jira ticket). QA Manager gặp khó khăn trong việc tổng hợp nguyên nhân gốc rễ (Root Cause Analysis - RCA).
3. **Tốn chi phí bảo trì kịch bản test (Test Maintenance Overhead):** Khi UI hoặc API thay đổi nhỏ, hàng loạt script kiểm thử bị gãy. Tester mất nhiều thời gian sửa locator, xpath thay vì tập trung vào nghiệp vụ mới.

---

## 3. Giải pháp đề xuất (Proposed Solution)
Xây dựng nền tảng thông minh với sự hỗ trợ của các Agentic AI:
1. **AI Failure Classifier & Auto-triage:** Tự động phân loại log test bị gãy dựa trên mô hình LLM. Hệ thống tự động phân biệt giữa bug thực tế của code (Regression Bug) và lỗi do môi trường / flaky test; tự động retry các test case nghi ngờ flaky.
2. **Tự động đề xuất bản vá kịch bản kiểm thử (Self-healing Test Scripts):** Phân tích DOM changes hoặc API contract schema diff để gợi ý bộ selector hoặc payload mới, giảm 70% thời gian bảo trì test.
3. **Bảng điều khiển tập trung & Thông báo thông minh:** Cung cấp Dashboard tổng hợp trực quan (Mean Time to Detect, Pass Rate, Flakiness Index), kết nối trực tiếp với Slack / Teams và tự động sinh ticket Jira chi tiết kèm bước tái hiện lỗi.
