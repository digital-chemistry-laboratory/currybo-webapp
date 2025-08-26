FROM python:3.13-bookworm
LABEL prune=keep

RUN apt update && apt install -y postgresql-common
RUN yes | /usr/share/postgresql-common/pgdg/apt.postgresql.org.sh
RUN apt update && apt install -y postgresql-client-16

WORKDIR /root
RUN mkdir /root/backups

COPY db-backup/* .

CMD ["python", "backup.py"]
