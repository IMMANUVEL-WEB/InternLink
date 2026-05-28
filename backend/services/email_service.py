import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv
from jinja2 import Template

load_dotenv()

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
FROM_EMAIL = os.getenv("FROM_EMAIL", "noreply@internlink.com")
FROM_NAME = os.getenv("FROM_NAME", "InternLink")


def send_email(to_email: str, subject: str, html_body: str, text_body: str = ""):
    if not SMTP_USER or not SMTP_PASSWORD:
        print(f"[EMAIL MOCK] To: {to_email} | Subject: {subject}")
        return True

    try:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = f"{FROM_NAME} <{FROM_EMAIL}>"
        msg["To"] = to_email

        if text_body:
            msg.attach(MIMEText(text_body, "plain"))
        msg.attach(MIMEText(html_body, "html"))

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            server.login(SMTP_USER, SMTP_PASSWORD)
            server.sendmail(FROM_EMAIL, to_email, msg.as_string())
        return True
    except Exception as e:
        print(f"Email error: {e}")
        return False


def send_selection_email(student_email: str, student_name: str, company_name: str,
                          internship_title: str, start_date: str = "TBD"):
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {{ font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 20px; }}
        .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }}
        .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 40px 32px; text-align: center; }}
        .header h1 {{ color: white; margin: 0; font-size: 28px; font-weight: 700; }}
        .header p {{ color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 16px; }}
        .confetti {{ font-size: 48px; margin-bottom: 12px; }}
        .body {{ padding: 32px; }}
        .body h2 {{ color: #1a1a2e; font-size: 22px; margin: 0 0 16px; }}
        .body p {{ color: #444; font-size: 15px; line-height: 1.7; margin: 0 0 16px; }}
        .highlight-box {{ background: #f0f4ff; border-left: 4px solid #667eea; border-radius: 6px; padding: 16px 20px; margin: 20px 0; }}
        .highlight-box strong {{ color: #667eea; }}
        .badge {{ display: inline-block; background: #e8f5e9; color: #2e7d32; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin: 8px 4px; }}
        .cta-btn {{ display: block; text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: 600; margin: 24px 0; }}
        .footer {{ background: #f9fafb; padding: 20px 32px; text-align: center; border-top: 1px solid #eee; }}
        .footer p {{ color: #888; font-size: 13px; margin: 4px 0; }}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="confetti">🎉</div>
          <h1>Congratulations!</h1>
          <p>You've been selected for an internship</p>
        </div>
        <div class="body">
          <h2>Dear {student_name},</h2>
          <p>We are thrilled to inform you that you have been <strong>selected</strong> for the internship position at <strong>{company_name}</strong>!</p>
          <div class="highlight-box">
            <p style="margin:0"><strong>Position:</strong> {internship_title}</p>
            <p style="margin:8px 0 0"><strong>Company:</strong> {company_name}</p>
            <p style="margin:8px 0 0"><strong>Start Date:</strong> {start_date}</p>
          </div>
          <p>The hiring team was impressed by your profile, skills, and enthusiasm. This is a fantastic opportunity to gain real-world experience and grow your career.</p>
          <p>Please log in to your InternLink dashboard to:</p>
          <span class="badge">✓ Confirm your acceptance</span>
          <span class="badge">✓ View onboarding details</span>
          <span class="badge">✓ Connect with the team</span>
          <a href="http://localhost:5173/student/dashboard" class="cta-btn">Go to Dashboard →</a>
          <p>If you have any questions, please don't hesitate to reach out through the platform or reply to this email.</p>
          <p>Wishing you all the best for this exciting journey ahead!</p>
          <p>Warm regards,<br><strong>The {company_name} Team</strong><br><em>via InternLink</em></p>
        </div>
        <div class="footer">
          <p>© 2024 InternLink · Connecting talent with opportunity</p>
          <p>You received this email because you applied for an internship on InternLink.</p>
        </div>
      </div>
    </body>
    </html>
    """
    return send_email(
        student_email,
        f"🎉 Congratulations! You've been selected at {company_name}",
        html
    )


def send_interview_scheduled_email(student_email: str, student_name: str, company_name: str,
                                    internship_title: str, interview_time: str, meet_link: str):
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {{ font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 20px; }}
        .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }}
        .header {{ background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 36px 32px; text-align: center; }}
        .header h1 {{ color: white; margin: 0; font-size: 26px; font-weight: 700; }}
        .icon {{ font-size: 44px; margin-bottom: 12px; }}
        .body {{ padding: 32px; }}
        .body p {{ color: #444; font-size: 15px; line-height: 1.7; }}
        .info-card {{ background: #f0fdf9; border: 1px solid #a7f3d0; border-radius: 10px; padding: 20px; margin: 20px 0; }}
        .info-row {{ display: flex; align-items: center; padding: 8px 0; border-bottom: 1px solid #d1fae5; font-size: 15px; color: #374151; }}
        .info-row:last-child {{ border-bottom: none; }}
        .label {{ color: #6b7280; width: 130px; flex-shrink: 0; }}
        .meet-btn {{ display: block; text-align: center; background: #1a73e8; color: white !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: 600; margin: 24px 0; }}
        .tips {{ background: #fffbeb; border-radius: 8px; padding: 16px 20px; margin-top: 16px; }}
        .tips h3 {{ color: #92400e; margin: 0 0 8px; font-size: 15px; }}
        .tips li {{ color: #78350f; font-size: 14px; margin: 4px 0; }}
        .footer {{ background: #f9fafb; padding: 20px; text-align: center; border-top: 1px solid #eee; }}
        .footer p {{ color: #888; font-size: 13px; margin: 4px 0; }}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="icon">📅</div>
          <h1>Interview Scheduled!</h1>
        </div>
        <div class="body">
          <p>Dear <strong>{student_name}</strong>,</p>
          <p>Great news! <strong>{company_name}</strong> has scheduled an interview with you for the position of <strong>{internship_title}</strong>.</p>
          <div class="info-card">
            <div class="info-row"><span class="label">📌 Position</span><span>{internship_title}</span></div>
            <div class="info-row"><span class="label">🏢 Company</span><span>{company_name}</span></div>
            <div class="info-row"><span class="label">🕐 Date & Time</span><span>{interview_time}</span></div>
            <div class="info-row"><span class="label">📹 Mode</span><span>Google Meet (Video)</span></div>
          </div>
          <a href="{meet_link}" class="meet-btn">Join Google Meet Interview →</a>
          <div class="tips">
            <h3>💡 Interview Tips</h3>
            <ul>
              <li>Test your camera and microphone beforehand</li>
              <li>Join 5 minutes before the scheduled time</li>
              <li>Keep your resume and portfolio handy</li>
              <li>Find a quiet, well-lit location</li>
              <li>Prepare questions about the role and company</li>
            </ul>
          </div>
          <p>Best of luck!</p>
          <p>The InternLink Team</p>
        </div>
        <div class="footer">
          <p>© 2024 InternLink · <a href="#">Manage Notifications</a></p>
        </div>
      </div>
    </body>
    </html>
    """
    return send_email(
        student_email,
        f"📅 Interview Scheduled – {internship_title} at {company_name}",
        html
    )


def send_rejection_email(student_email: str, student_name: str,
                          company_name: str, internship_title: str):
    html = f"""
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body {{ font-family: 'Segoe UI', Arial, sans-serif; background: #f4f7f9; margin: 0; padding: 20px; }}
        .container {{ max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }}
        .header {{ background: linear-gradient(135deg, #636e72 0%, #b2bec3 100%); padding: 36px 32px; text-align: center; }}
        .header h1 {{ color: white; margin: 0; font-size: 24px; }}
        .body {{ padding: 32px; }}
        .body p {{ color: #444; font-size: 15px; line-height: 1.8; }}
        .cta-btn {{ display: block; text-align: center; background: #667eea; color: white !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; margin: 24px 0; }}
        .footer {{ text-align: center; padding: 20px; border-top: 1px solid #eee; }}
        .footer p {{ color: #999; font-size: 13px; }}
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Application Update</h1>
        </div>
        <div class="body">
          <p>Dear <strong>{student_name}</strong>,</p>
          <p>Thank you for your interest in the <strong>{internship_title}</strong> position at <strong>{company_name}</strong> and for taking the time to apply through InternLink.</p>
          <p>After careful consideration, the team has decided to move forward with other candidates whose experience more closely aligns with their current needs. Please know that this was a competitive process.</p>
          <p>We encourage you to keep applying — there are many great opportunities waiting for you!</p>
          <a href="http://localhost:5173/internships" class="cta-btn">Explore More Internships →</a>
          <p>All the best,<br><strong>InternLink Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 InternLink</p>
        </div>
      </div>
    </body>
    </html>
    """
    return send_email(
        student_email,
        f"Application Update – {internship_title} at {company_name}",
        html
    )
